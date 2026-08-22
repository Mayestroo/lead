import Link from "next/link";
import { 
  Users, Flame, MailCheck, MessageSquare, TrendingUp, 
  ArrowUpRight, Target, ShoppingBag, Sparkles, CheckCircle2, ChevronRight 
} from "lucide-react";

export default function DashboardOverviewPage() {
  const stats = [
    { label: "Discovered Prospects", value: "1,240", change: "+18% this week", icon: Target, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
    { label: "Verified HOT Leads", value: "84", change: "Score 90+", icon: Flame, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
    { label: "Pending Approvals", value: "12", change: "Requires review", icon: MailCheck, color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
    { label: "Sample Orders", value: "5", change: "$12.4K Pipeline", icon: ShoppingBag, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" }
  ];

  const recentHotLeads = [
    {
      name: "SOQ WAY Fashion",
      country: "Russia · Moscow",
      score: 94,
      source: "Wildberries Top Seller",
      skuMatch: "Basic Oversize T-Shirt 200 GSM",
      contact: "Elena Smirnova (Founder)",
      channel: "Telegram (@elena_soqway)"
    },
    {
      name: "UrbanKnitwear Brand",
      country: "Kazakhstan · Almaty",
      score: 91,
      source: "Ozon Storefront",
      skuMatch: "Classic Pique Polo 220 GSM",
      contact: "Dmitry V. (Purchasing)",
      channel: "Email (purchasing@urbanknit.kz)"
    },
    {
      name: "StreetVibe Apparel",
      country: "Russia · St. Petersburg",
      score: 89,
      source: "Instagram Brand",
      skuMatch: "Heavyweight Hoodie 340 GSM",
      contact: "Anna K. (Brand Director)",
      channel: "Telegram (@streetvibe_brand)"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Top Banner Alert */}
      <div className="glass-panel p-6 rounded-2xl bg-gradient-to-r from-blue-900/40 via-slate-900 to-slate-900 border border-blue-500/30 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Discovery Campaign Active: Russia WB & Ozon Sellers Q3</h2>
            <p className="text-xs text-slate-400 mt-0.5">Scraping 50 targets/day · 12 cold outreach drafts awaiting approval in queue</p>
          </div>
        </div>
        <Link
          href="/dashboard/outreach"
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition-all flex items-center gap-2"
        >
          Review 12 Drafts <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="glass-panel p-5 rounded-2xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-400">{stat.label}</span>
                <div className={`p-2 rounded-xl border ${stat.bg} ${stat.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline justify-between">
                <h3 className="text-2xl font-black text-white">{stat.value}</h3>
                <span className="text-[11px] font-medium text-emerald-400 flex items-center gap-0.5">
                  {stat.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two Column Layout: Hot Leads & Channel Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: High Priority Opportunities */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-white">Top Qualified B2B Opportunities</h3>
              <p className="text-xs text-slate-400">Prospects with highest volume & capability match</p>
            </div>
            <Link
              href="/dashboard/leads"
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
            >
              View Kanban Board <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {recentHotLeads.map((lead, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-sm text-white">{lead.name}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      🔥 Score {lead.score}
                    </span>
                    <span className="text-xs text-slate-400">· {lead.country}</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    <strong className="text-slate-300">Match:</strong> {lead.skuMatch}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {lead.contact} · <span className="text-cyan-400">{lead.channel}</span>
                  </p>
                </div>

                <Link
                  href="/dashboard/outreach"
                  className="px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/30 text-xs font-semibold transition-all text-center"
                >
                  Send Proposal
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Discovery Channel Performance */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white mb-1">Discovery Channels</h3>
            <p className="text-xs text-slate-400 mb-6">Source conversion to qualified leads</p>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                  <span>Wildberries Storefronts</span>
                  <span className="font-bold text-white">44% (37 leads)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: "44%" }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                  <span>Ozon Clothing Brands</span>
                  <span className="font-bold text-white">28% (24 leads)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-cyan-400 rounded-full" style={{ width: "28%" }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                  <span>Telegram B2B Groups</span>
                  <span className="font-bold text-white">18% (15 leads)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-indigo-400 rounded-full" style={{ width: "18%" }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                  <span>Google / Yandex Search</span>
                  <span className="font-bold text-white">10% (8 leads)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full" style={{ width: "10%" }} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 text-xs text-slate-400 flex items-center justify-between">
            <span>Average AI Qualification Cost:</span>
            <span className="font-bold text-emerald-400">$0.006 / lead</span>
          </div>
        </div>
      </div>
    </div>
  );
}
