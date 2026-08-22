import { prisma, Company } from "@lead/database";

export interface CompanyCandidate {
  name: string;
  legalName?: string | null;
  innTaxId?: string | null;
  websiteUrl?: string | null;
  country: string;
  city?: string | null;
  estimatedSize?: string | null;
}

export class DeduplicationService {
  /**
   * Normalizes a URL to extract its base domain name.
   */
  normalizeDomain(url?: string | null): string | null {
    if (!url) return null;
    try {
      let clean = url.trim().toLowerCase();
      if (!clean.startsWith("http://") && !clean.startsWith("https://")) {
        clean = `https://${clean}`;
      }
      const parsed = new URL(clean);
      return parsed.hostname.replace(/^www\./, "");
    } catch {
      return url.toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, "").split("/")[0];
    }
  }

  /**
   * Checks for duplicate companies in PostgreSQL within the tenant organization.
   * Priority:
   * 1. Exact INN / Tax ID match
   * 2. Normalized Domain match
   * 3. Normalized Name match
   */
  async findDuplicate(
    organizationId: string,
    candidate: CompanyCandidate
  ): Promise<Company | null> {
    // 1. Check exact INN Tax ID match
    if (candidate.innTaxId) {
      const byInn = await prisma.company.findFirst({
        where: {
          organizationId,
          innTaxId: candidate.innTaxId.trim()
        }
      });
      if (byInn) return byInn;
    }

    // 2. Check normalized domain match
    const domain = this.normalizeDomain(candidate.websiteUrl);
    if (domain) {
      const byDomain = await prisma.company.findFirst({
        where: {
          organizationId,
          websiteUrl: {
            contains: domain,
            mode: "insensitive"
          }
        }
      });
      if (byDomain) return byDomain;
    }

    // 3. Check exact brand or legal name match (case-insensitive)
    const byName = await prisma.company.findFirst({
      where: {
        organizationId,
        OR: [
          { name: { equals: candidate.name.trim(), mode: "insensitive" } },
          ...(candidate.legalName
            ? [{ legalName: { equals: candidate.legalName.trim(), mode: "insensitive" } }]
            : [])
        ]
      }
    });

    return byName;
  }

  /**
   * Upserts the company, ensuring no duplicate tenant records are created.
   */
  async findOrCreateCompany(
    organizationId: string,
    candidate: CompanyCandidate
  ): Promise<{ company: Company; isNew: boolean }> {
    const existing = await this.findDuplicate(organizationId, candidate);

    if (existing) {
      // Enrich existing company if candidate has additional info (e.g. INN)
      const updated = await prisma.company.update({
        where: { id: existing.id },
        data: {
          innTaxId: existing.innTaxId || candidate.innTaxId,
          legalName: existing.legalName || candidate.legalName,
          websiteUrl: existing.websiteUrl || candidate.websiteUrl,
          city: existing.city || candidate.city,
          estimatedSize: existing.estimatedSize || candidate.estimatedSize
        }
      });
      return { company: updated, isNew: false };
    }

    const created = await prisma.company.create({
      data: {
        organizationId,
        name: candidate.name.trim(),
        legalName: candidate.legalName?.trim() || null,
        innTaxId: candidate.innTaxId?.trim() || null,
        websiteUrl: candidate.websiteUrl?.trim() || null,
        country: candidate.country || "Russia",
        city: candidate.city?.trim() || null,
        estimatedSize: candidate.estimatedSize || null,
        isVerified: Boolean(candidate.innTaxId)
      }
    });

    return { company: created, isNew: true };
  }
}
