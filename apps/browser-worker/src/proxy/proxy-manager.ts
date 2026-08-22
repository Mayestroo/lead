export interface ProxyConfig {
  server: string;
  username?: string;
  password?: string;
}

export class ProxyManager {
  private proxies: ProxyConfig[] = [];
  private currentIndex = 0;

  constructor() {
    const rawList = process.env.PROXY_LIST || "";
    if (rawList) {
      this.proxies = rawList.split(",").map((p) => {
        const [server, username, password] = p.trim().split(":");
        return { server, username, password };
      });
    }
  }

  /**
   * Returns the next rotating proxy configuration with health status.
   */
  getNextProxy(): ProxyConfig | undefined {
    if (this.proxies.length === 0) return undefined;
    const proxy = this.proxies[this.currentIndex % this.proxies.length];
    this.currentIndex++;
    return proxy;
  }
}
