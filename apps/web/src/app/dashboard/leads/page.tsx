"use client";

import { useState } from "react";
import { 
  Flame, Search, Filter, Phone, Mail, Send, Eye, 
  CheckCircle, ArrowRight, ShieldCheck, ChevronRight, X 
} from "lucide-react";

interface LeadCard {
  id: string;
  name: string;
  legalName: string;
  country: string;
  status: string;
  score: number;
  priority: "HOT" | "HIGH" | "MEDIUM";
  matchedSku: string;
  contactName: string;
  contactRole: string;
  telegram: string;
  email: string;
  wbSkus: number;
  wbReviews: number;
  reasoning: string;
}

export default function LeadsKanbanPage() {
  const [selectedLead, setSelectedLead] = useState<LeadCard | null>(null);

  const stages = [
    { key: "QUALIFIED", label: "Qualified (HOT)", count: 2 },
    { key: "CONTACTED", label: "Contacted", count: 1 },
    { key: "PRICE_SENT", label: "Quotation Sent", count: 1 },
    { key: "SAMPLE_REQUESTED", label: "Sample Order", count: 1 }
  ];

  const leads: LeadCard[] = [
    {
      id: "1",
      name: "SOQ WAY Fashion",
      legalName: "ООО 'СОК ВЕЙ ТРЕЙД'",
      country: "Russia · Moscow",
      status: "QUALIFIED",
      score: 94,
      priority: "HOT",
      matchedSku: "Basic Oversize T-Shirt 200 GSM Cotton",
      contactName: "Elena Smirnova",
      contactRole: "Founder & Brand Owner",
      telegram: "@elena_soqway",
      email: "brand@soqway.ru",
      wbSkus: 47,
      wbReviews: 12400,
      reasoning: "High sales volume on WB, exact 100% cotton oversize t-shirt match, verified founder Telegram handle."
    },
    {
      id: "2",
      name: "Aura Minimalist Apparel",
      legalName: "ИП 'Ауров А.В.'",
      country: "Russia · Yekaterinburg",
      status: "QUALIFIED",
      score: 92,
      priority: "HOT",
      matchedSku: "Heavyweight Boxy Tee 240 GSM",
      contactName: "Artem Aurov",
      contactRole: "Purchasing Director",
      telegram: "@artem_aura",
      email: "opt@aurabrand.ru",
      wbSkus: 18,
      wbReviews: 5300,
      reasoning: "Premium streetwear brand with high rating. Seeks OEKO-TEX certified cotton supplier."
    },
    {
      id: "3",
      name: "UrbanKnitwear KZ",
      legalName: "ТОО 'Urban Knit Almaty'",
      country: "Kazakhstan · Almaty",
      status: "CONTACTED",
      score: 88,
      priority: "HIGH",
      matchedSku: "Classic Men's Pique Polo 220 GSM",
      contactName: "Dmitry Vassilyev",
      contactRole: "Head of Sourcing",
      telegram: "@dmitry_v_kz",
      email: "sourcing@urbanknit.kz",
      wbSkus: 32,
      wbReviews: 8900,
      reasoning: "Major regional seller across Kaspi and WB. Looking for direct Uzbekistan factory pricing."
    },
    {
      id: "4",
      name: "Nordic Basic Wear",
      legalName: "ООО 'НОРДИК РИТЕЙЛ'",
      country: "Russia · St. Petersburg",
      status: "PRICE_SENT",
      score: 91,
      priority: "HOT",
      matchedSku: "Basic Unisex T-Shirt 180 GSM",
      contactName: "Maxim Ivanov",
      contactRole: "CEO",
      telegram: "@maxim_nordic",
      email: "ceo@nordicwear.ru",
      wbSkus: 65,
      wbReviews: 24000,
      reasoning: "Large distributor ordering 5,000 pcs batches monthly. Sent formal FCA quote ($2.20/pc)."
    },
    {
      id: "5",
      name: "StreetVibe Apparel",
      legalName: "ИП 'Смирнов К.Д.'",
      country: "Russia · Krasnodar",
      status: "SAMPLE_REQUESTED",
      score: 89,
      priority: "HIGH",
      matchedSku: "Heavyweight Hoodie 340 GSM",
      contactName: "Kirill Smirnov",
      contactRole: "Creative Director",
      telegram: "@kirill_vibe",
      email: "kirill@streetvibe.ru",
      wbSkus: 12,
      wbReviews: 4100,
      reasoning: "Ordered 2 sample test hoodies (Black & Vintage Grey). Shipped via CDEK Express."
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header with Search & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Lead Acquisition Pipeline</h2>
          <p className="text-xs text-slate-400">Manage qualified B2B fashion prospects and track deals from discovery to sample delivery</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search companies or emails..."
              className="pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500 w-64"
            />
          </div>
          <button className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white text-xs flex items-center gap-2">
            <Filter className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Kanban Stages Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-start">
        {stages.map((stage) => {
          const stageLeads = leads.filter((l) => l.status === stage.key);
          return (
            <div key={stage.key} className="glass-panel p-4 rounded-2xl flex flex-col min-h-[500px]">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
                <span className="text-xs font-bold text-white tracking-wide">{stage.label}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {stageLeads.length}
                </span>
              </div>

              <div className="space-y-3 flex-1">
                {stageLeads.map((lead) => (
                  <div
                    key={lead.id}
                    onClick={() => setSelectedLead(lead)}
                    className="p-4 rounded-xl bg-slate-900/90 border border-slate-800/80 hover:border-blue-500/60 hover:shadow-lg hover:shadow-blue-500/10 cursor-pointer transition-all space-y-3 group"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors">
                          {lead.name}
                        </h4>
                        <p className="text-[11px] text-slate-500">{lead.country}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                        <Flame className="w-3 h-3" /> {lead.score}
                      </span>
                    </div>

                    <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800 text-[11px] text-slate-300">
                      <span className="text-slate-500 font-medium">Match: </span>
                      <span className="font-semibold text-cyan-300">{lead.matchedSku}</span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/60">
                      <span className="truncate max-w-[130px]">{lead.contactName}</span>
                      <span className="text-blue-400 font-medium flex items-center gap-0.5">
                        Details <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Slide-Over Lead Dossier Modal Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-xl bg-slate-950 border-l border-slate-800 h-full overflow-y-auto p-8 flex flex-col justify-between shadow-2xl">
            <div>
              {/* Header */}
              <div className="flex items-start justify-between pb-6 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl font-bold text-white">{selectedLead.name}</h3>
                    <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      Score {selectedLead.score}/100
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{selectedLead.legalName} · {selectedLead.country}</p>
                </div>
                <button
                  onClick={() => setSelectedLead(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Dossier Body */}
              <div className="py-6 space-y-6">
                {/* AI Rationale */}
                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 space-y-1">
                  <h5 className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> AI Qualification Rationale
                  </h5>
                  <p className="text-xs text-slate-300 leading-relaxed">{selectedLead.reasoning}</p>
                </div>

                {/* Marketplace Metrics */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[11px] text-slate-400">Marketplace Catalog Size</span>
                    <p className="text-base font-bold text-white mt-1">{selectedLead.wbSkus} Active SKUs</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[11px] text-slate-400">Total Customer Reviews</span>
                    <p className="text-base font-bold text-white mt-1">{selectedLead.wbReviews.toLocaleString()}+ Reviews</p>
                  </div>
                </div>

                {/* Primary Decision Maker Contact */}
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Primary Decision Maker</h5>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-white">{selectedLead.contactName}</p>
                      <p className="text-xs text-slate-400">{selectedLead.contactRole}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Verified Contact
                    </span>
                  </div>
                  <div className="space-y-1.5 text-xs text-slate-300 pt-2 border-t border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <Send className="w-3.5 h-3.5 text-cyan-400" />
                      <span className="text-cyan-400 font-medium">{selectedLead.telegram}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span>{selectedLead.email}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions Footer */}
            <div className="pt-6 border-t border-slate-800 flex items-center gap-3">
              <button
                onClick={() => setSelectedLead(null)}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-all shadow-md shadow-blue-600/20"
              >
                Send Proposal Draft
              </button>
              <button
                onClick={() => setSelectedLead(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
