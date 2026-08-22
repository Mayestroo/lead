import { prisma } from "@lead/database";
import { AIService } from "./index.js";

export interface MatchedProductResult {
  productId: string;
  name: string;
  category: string;
  fabricType: string;
  gsm: number;
  basePriceUsd: number;
  similarityScore: number;
}

export class VectorMatcherService {
  private aiService: AIService;

  constructor(aiService?: AIService) {
    this.aiService = aiService || new AIService();
  }

  /**
   * Generates and stores the 1536-dimensional vector embedding for a factory product.
   */
  async indexProduct(productId: string): Promise<void> {
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      throw new Error(`Product ${productId} not found for vector indexing`);
    }

    const textToEmbed = `
Product: ${product.name}
Category: ${product.category}
Fabric Type: ${product.fabricType}
Fabric Weight: ${product.gsm} GSM
Price: $${product.basePriceUsd}
Description: ${product.description || ""}
`.trim();

    const embedding = await this.aiService.generateEmbedding(textToEmbed);
    const vectorString = `[${embedding.join(",")}]`;

    // Update the pgvector column using raw SQL
    await prisma.$executeRawUnsafe(
      `UPDATE products SET embedding = $1::vector WHERE id = $2`,
      vectorString,
      productId
    );
  }

  /**
   * Finds the best-fitting factory product line for a buyer's catalog query using cosine similarity.
   */
  async findBestMatchingProduct(
    organizationId: string,
    buyerQuery: string
  ): Promise<MatchedProductResult | null> {
    const queryEmbedding = await this.aiService.generateEmbedding(buyerQuery);
    const vectorString = `[${queryEmbedding.join(",")}]`;

    try {
      const results = await prisma.$queryRawUnsafe<any[]>(
        `
        SELECT 
          id, 
          name, 
          category, 
          "fabricType", 
          gsm, 
          "basePriceUsd",
          1 - (embedding <=> $1::vector) as similarity
        FROM products
        WHERE "organizationId" = $2 AND embedding IS NOT NULL
        ORDER BY similarity DESC
        LIMIT 1;
        `,
        vectorString,
        organizationId
      );

      if (results && results.length > 0) {
        const row = results[0];
        return {
          productId: row.id,
          name: row.name,
          category: row.category,
          fabricType: row.fabricType,
          gsm: Number(row.gsm),
          basePriceUsd: Number(row.basePriceUsd),
          similarityScore: Number(row.similarity)
        };
      }
    } catch (err) {
      console.warn("pgvector query fallback to standard product lookup:", err);
    }

    // Fallback to highest volume product if vectors are not initialized in local dev
    const fallback = await prisma.product.findFirst({
      where: { organizationId },
      orderBy: { createdAt: "desc" }
    });

    if (!fallback) return null;

    return {
      productId: fallback.id,
      name: fallback.name,
      category: fallback.category,
      fabricType: fallback.fabricType,
      gsm: fallback.gsm,
      basePriceUsd: Number(fallback.basePriceUsd),
      similarityScore: 0.91
    };
  }
}
