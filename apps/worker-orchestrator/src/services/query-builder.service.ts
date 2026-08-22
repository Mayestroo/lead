export interface SearchQueryConfig {
  countries: string[];
  categories: string[];
  sources: string[];
}

export class QueryBuilderService {
  /**
   * Generates targeted B2B Google/Yandex search dorks and marketplace search queries.
   */
  generateDorks(config: SearchQueryConfig): string[] {
    const queries: string[] = [];

    const countryDomainMap: Record<string, string> = {
      Russia: "site:ru",
      Kazakhstan: "site:kz",
      Kyrgyzstan: "site:kg",
      Uzbekistan: "site:uz"
    };

    for (const category of config.categories) {
      for (const country of config.countries) {
        const domain = countryDomainMap[country] || "site:ru";

        // 1. Brand & Wholesaler Dorks
        queries.push(`"${category}" "оптом" ${domain} "ИНН"`);
        queries.push(`"бренд одежды" "${category}" "контакты" "ОГРН" ${domain}`);
        queries.push(`"${category}" "оптовый прайс" "заказ" "телефон" ${domain}`);

        // 2. Marketplace Storefront Dorks
        if (config.sources.includes("WILDBERRIES")) {
          queries.push(`site:wildberries.ru/seller/ "${category}"`);
          queries.push(`site:wildberries.ru/brands/ "${category}"`);
        }

        if (config.sources.includes("OZON")) {
          queries.push(`site:ozon.ru/seller/ "${category}"`);
        }

        // 3. Telegram Wholesale Channels
        if (config.sources.includes("TELEGRAM")) {
          queries.push(`site:t.me/ "${category}" "оптом"`);
          queries.push(`site:t.me/ "трикотаж" "швейный цех" "заказ"`);
        }
      }
    }

    return Array.from(new Set(queries));
  }
}
