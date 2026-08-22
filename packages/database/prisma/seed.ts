import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding AI Sales Agent Database...");

  // 1. Create Default Factory Organization
  const org = await prisma.organization.upsert({
    where: { slug: "arsh-textile" },
    update: {},
    create: {
      name: "ARSH Textile Factory",
      slug: "arsh-textile",
      country: "Uzbekistan",
      city: "Tashkent",
      productionCap: "150,000 pcs / month",
      moqDefault: 500
    }
  });

  console.log(`Created Organization: ${org.name} (${org.id})`);

  // 2. Create Admin & Sales Manager Users
  const passwordHash = await bcrypt.hash("Password123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@arsh-textile.uz" },
    update: {},
    create: {
      organizationId: org.id,
      email: "admin@arsh-textile.uz",
      passwordHash,
      fullName: "Alisher Usmanov",
      role: "FACTORY_ADMIN"
    }
  });

  const sales = await prisma.user.upsert({
    where: { email: "sales@arsh-textile.uz" },
    update: {},
    create: {
      organizationId: org.id,
      email: "sales@arsh-textile.uz",
      passwordHash,
      fullName: "Rustam Karimov",
      role: "SALES_MANAGER"
    }
  });

  console.log(`Created Users: ${admin.email}, ${sales.email}`);

  // 3. Create Sample Product Catalog
  const p1 = await prisma.product.create({
    data: {
      organizationId: org.id,
      name: "Basic Oversize T-Shirt 200 GSM",
      category: "T-Shirts",
      fabricType: "100% Combed Cotton, Single Jersey",
      gsm: 200,
      basePriceUsd: 2.20,
      moq: 500,
      description: "High quality heavyweight combed cotton oversize t-shirt, pre-shrunk, ideal for streetwear brands and marketplace sellers.",
      variants: {
        create: [
          { color: "Black", sizes: ["S", "M", "L", "XL", "XXL"], sku: "TS-OVR-BLK-200" },
          { color: "White", sizes: ["S", "M", "L", "XL", "XXL"], sku: "TS-OVR-WHT-200" },
          { color: "Navy", sizes: ["S", "M", "L", "XL", "XXL"], sku: "TS-OVR-NVY-200" }
        ]
      }
    }
  });

  const p2 = await prisma.product.create({
    data: {
      organizationId: org.id,
      name: "Classic Men's Polo Shirt 220 GSM",
      category: "Polo",
      fabricType: "100% Cotton Pique",
      gsm: 220,
      basePriceUsd: 3.40,
      moq: 500,
      description: "Classic collar pique polo shirt with durable mother-of-pearl buttons.",
      variants: {
        create: [
          { color: "Black", sizes: ["M", "L", "XL", "XXL"], sku: "POLO-CLS-BLK-220" },
          { color: "Burgundy", sizes: ["M", "L", "XL", "XXL"], sku: "POLO-CLS-BUR-220" }
        ]
      }
    }
  });

  console.log(`Created Products: ${p1.name}, ${p2.name}`);

  // 4. Create Active Discovery Campaign
  const campaign = await prisma.campaign.create({
    data: {
      organizationId: org.id,
      name: "Russia - WB & Ozon Knitwear Sellers Q3",
      targetCountries: ["Russia", "Kazakhstan"],
      targetCategories: ["Women's Clothing", "Basic T-Shirts"],
      targetSources: ["WILDBERRIES", "OZON", "GOOGLE", "TELEGRAM"],
      minLeadScore: 70,
      dailyLimit: 50,
      status: "ACTIVE"
    }
  });

  console.log(`Created Campaign: ${campaign.name}`);

  // 5. Create Sample Qualified Lead
  const company = await prisma.company.create({
    data: {
      organizationId: org.id,
      name: "SOQ WAY Fashion",
      legalName: "ООО 'СОК ВЕЙ ТРЕЙД'",
      innTaxId: "7701987654",
      websiteUrl: "https://soqway.ru",
      country: "Russia",
      city: "Moscow",
      estimatedSize: "20-50 employees, 50K+ orders/mo",
      isVerified: true,
      contacts: {
        create: [
          {
            fullName: "Elena Smirnova",
            roleTitle: "Founder & Brand Owner",
            email: "brand@soqway.ru",
            phone: "+79991234567",
            telegramUsername: "@elena_soqway",
            confidenceScore: 0.94,
            verification: "ACTIVE_SOCIAL"
          }
        ]
      },
      sourceRecords: {
        create: [
          {
            sourceType: "WILDBERRIES",
            sourceUrl: "https://www.wildberries.ru/seller/123456",
            externalId: "123456",
            rawMetadata: {
              skuCount: 47,
              totalReviews: 12400,
              avgRating: 4.8,
              topProduct: "Женская оверсайз футболка базовая"
            }
          }
        ]
      }
    }
  });

  const lead = await prisma.lead.create({
    data: {
      organizationId: org.id,
      campaignId: campaign.id,
      companyId: company.id,
      assignedUserId: sales.id,
      status: "HOT",
      totalScore: 94,
      priority: "HOT",
      matchedProduct: "Basic Oversize T-Shirt 200 GSM",
      notes: "Top Wildberries seller in basic knitwear. High volume repeat potential.",
      scores: {
        create: [
          {
            ruleScore: 95,
            aiScore: 92,
            dataConfidence: 95,
            finalScore: 94,
            reasoning: "High sales volume on WB, exact 100% cotton oversize t-shirt match, verified founder Telegram handle.",
            breakdownJson: {
              salesVolume: 20,
              productFit: 20,
              companyFit: 15,
              contactability: 10,
              geography: 5,
              aiAssessment: 16,
              confidence: 8
            }
          }
        ]
      },
      conversations: {
        create: [
          {
            channel: "TELEGRAM",
            messages: {
              create: [
                {
                  direction: "OUTBOUND",
                  channel: "TELEGRAM",
                  body: "Здравствуйте, Елена! Увидели популярность ваших женских оверсайз футболок на Wildberries. Мы — трикотажная фабрика из Узбекистана, производим 100% гребенной хлопок 200 GSM. Можем снизить себестоимость базовой футболки на 18-22% при сохранении премиального качества. Отправить расчет и наш оптовый каталог?",
                  approvalState: "PENDING_APPROVAL",
                  aiIntent: "INITIAL_OUTREACH"
                }
              ]
            }
          }
        ]
      }
    }
  });

  console.log(`Created Demo Lead: ${company.name} (${lead.id}) with score ${lead.totalScore}`);
  console.log("Database Seeding Finished Successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
