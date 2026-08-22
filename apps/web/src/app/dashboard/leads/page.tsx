"use client";

import { useState } from "react";
import { 
  Table, Tag, Drawer, Segmented, Button, Space, 
  Tooltip, Badge, Card 
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { 
  Flame, Search, Filter, Phone, Mail, Send, Eye, 
  CheckCircle, ArrowRight, ShieldCheck, ChevronRight, X, 
  LayoutGrid, ListFilter, Sparkles, Building2, Globe, ExternalLink 
} from "lucide-react";

interface LeadRecord {
  key: string;
  id: string;
  name: string;
  legalName: string;
  country: string;
  city: string;
  status: "QUALIFIED" | "CONTACTED" | "PRICE_SENT" | "SAMPLE_REQUESTED" | "WON";
  score: number;
  priority: "HOT" | "HIGH" | "MEDIUM" | "LOW";
  matchedSku: string;
  contactName: string;
  contactRole: string;
  telegram: string;
  email: string;
  wbSkus: number;
  wbReviews: number;
  reasoning: string;
  createdAt: string;
}

const mockLeads: LeadRecord[] = [
  {
    key: "1",
    id: "1",
    name: "SOQ WAY Fashion",
    legalName: "ООО 'СОК ВЕЙ ТРЕЙД'",
    country: "Russia",
    city: "Moscow",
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
    reasoning: "High sales volume on WB, exact 100% cotton oversize t-shirt match, verified founder Telegram handle.",
    createdAt: "2026-08-21"
  },
  {
    key: "2",
    id: "2",
    name: "Aura Minimalist Apparel",
    legalName: "ИП 'Ауров А.В.'",
    country: "Russia",
    city: "Yekaterinburg",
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
    reasoning: "Premium streetwear brand with high rating. Seeks OEKO-TEX certified cotton supplier.",
    createdAt: "2026-08-20"
  },
  {
    key: "3",
    id: "3",
    name: "UrbanKnitwear KZ",
    legalName: "ТОО 'Urban Knit Almaty'",
    country: "Kazakhstan",
    city: "Almaty",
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
    reasoning: "Major regional seller across Kaspi and WB. Looking for direct Uzbekistan factory pricing.",
    createdAt: "2026-08-19"
  },
  {
    key: "4",
    id: "4",
    name: "Nordic Basic Wear",
    legalName: "ООО 'НОРДИК РИТЕЙЛ'",
    country: "Russia",
    city: "St. Petersburg",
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
    reasoning: "Large distributor ordering 5,000 pcs batches monthly. Sent formal FCA quote ($2.20/pc).",
    createdAt: "2026-08-18"
  },
  {
    key: "5",
    id: "5",
    name: "StreetVibe Apparel",
    legalName: "ИП 'Смирнов К.Д.'",
    country: "Russia",
    city: "Krasnodar",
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
    reasoning: "Ordered 2 sample test hoodies (Black & Vintage Grey). Shipped via CDEK Express.",
    createdAt: "2026-08-17"
  }
];

export default function LeadsPage() {
  const [viewMode, setViewMode] = useState<"table" | "kanban">("table");
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState<string | null>(null);

  const filteredLeads = mockLeads.filter((lead) => {
    const matchSearch =
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.legalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.matchedSku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCountry = countryFilter ? lead.country === countryFilter : true;
    return matchSearch && matchCountry;
  });

  const columns: ColumnsType<LeadRecord> = [
    {
      title: "Company & Brand",
      dataIndex: "name",
      key: "name",
      render: (text, record) => (
        <div>
          <div className="font-bold text-sm text-white flex items-center gap-2">
            <span>{text}</span>
            {record.priority === "HOT" && (
              <Tag color="volcano" className="font-bold text-[10px] m-0 border-0 flex items-center gap-0.5">
                <Flame className="w-3 h-3 inline" /> HOT
              </Tag>
            )}
          </div>
          <div className="text-xs text-slate-400 mt-0.5">
            {record.legalName} · <span className="text-slate-500">{record.city}, {record.country}</span>
          </div>
        </div>
      ),
      sorter: (a, b) => a.name.localeCompare(b.name)
    },
    {
      title: "Lead Score",
      dataIndex: "score",
      key: "score",
      align: "center",
      render: (score: number) => {
        let color = "blue";
        if (score >= 90) color = "#f59e0b";
        else if (score >= 80) color = "#06b6d4";
        return (
          <div className="inline-flex flex-col items-center">
            <span className="font-black text-base" style={{ color }}>
              {score}
            </span>
            <span className="text-[10px] text-slate-500 uppercase">/ 100</span>
          </div>
        );
      },
      sorter: (a, b) => a.score - b.score
    },
    {
      title: "Matched Factory Capability",
      dataIndex: "matchedSku",
      key: "matchedSku",
      render: (sku: string) => (
        <span className="text-xs font-semibold text-cyan-300 bg-cyan-950/40 px-2.5 py-1 rounded-lg border border-cyan-800/40">
          {sku}
        </span>
      )
    },
    {
      title: "Primary Decision Maker",
      key: "contact",
      render: (_, record) => (
        <div className="text-xs">
          <div className="font-semibold text-slate-200">{record.contactName}</div>
          <div className="text-slate-400 text-[11px]">{record.contactRole}</div>
          <div className="text-cyan-400 text-[11px] mt-0.5">{record.telegram}</div>
        </div>
      )
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          QUALIFIED: "gold",
          CONTACTED: "blue",
          PRICE_SENT: "cyan",
          SAMPLE_REQUESTED: "purple",
          WON: "green"
        };
        return (
          <Tag color={colorMap[status] || "default"} className="font-semibold px-2.5 py-0.5 rounded-full text-xs">
            {status.replace("_", " ")}
          </Tag>
        );
      },
      filters: [
        { text: "Qualified", value: "QUALIFIED" },
        { text: "Contacted", value: "CONTACTED" },
        { text: "Price Sent", value: "PRICE_SENT" },
        { text: "Sample Requested", value: "SAMPLE_REQUESTED" }
      ],
      onFilter: (value, record) => record.status === value
    },
    {
      title: "Action",
      key: "action",
      align: "right",
      render: (_, record) => (
        <Button
          type="link"
          onClick={() => setSelectedLead(record)}
          className="text-blue-400 hover:text-blue-300 font-semibold text-xs p-0 flex items-center gap-1"
        >
          <span>Dossier</span> <ChevronRight className="w-3.5 h-3.5 inline" />
        </Button>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">B2B Prospect Intelligence</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Deduplicated apparel brands, marketplace volume ratings, and AI semantic vector capability scores
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Segmented
            options={[
              { label: "Table View", value: "table", icon: <ListFilter className="w-3.5 h-3.5 inline mr-1" /> },
              { label: "Kanban Pipeline", value: "kanban", icon: <LayoutGrid className="w-3.5 h-3.5 inline mr-1" /> }
            ]}
            value={viewMode}
            onChange={(val) => setViewMode(val as "table" | "kanban")}
            className="bg-slate-900 border border-slate-800 p-1"
          />

          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search companies, INN or SKUs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500 w-64"
            />
          </div>
        </div>
      </div>

      {/* Table View (Ant Design v5 Table) */}
      {viewMode === "table" ? (
        <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800 shadow-xl">
          <Table
            columns={columns}
            dataSource={filteredLeads}
            pagination={{
              pageSize: 8,
              showTotal: (total) => `Total ${total} qualified leads`,
              className: "p-4 text-xs"
            }}
            rowClassName={() => "cursor-pointer hover:bg-slate-900/60 transition-colors"}
            onRow={(record) => ({
              onClick: () => setSelectedLead(record)
            })}
          />
        </div>
      ) : (
        /* Kanban View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-start">
          {["QUALIFIED", "CONTACTED", "PRICE_SENT", "SAMPLE_REQUESTED"].map((stg) => {
            const stgLeads = filteredLeads.filter((l) => l.status === stg);
            return (
              <div key={stg} className="glass-panel p-4 rounded-2xl flex flex-col min-h-[500px]">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
                  <span className="text-xs font-bold text-white tracking-wide">{stg.replace("_", " ")}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                    {stgLeads.length}
                  </span>
                </div>

                <div className="space-y-3 flex-1">
                  {stgLeads.map((lead) => (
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
                          <p className="text-[11px] text-slate-500">{lead.city}, {lead.country}</p>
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
                          Dossier <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Ant Design Slide-Over Lead Dossier Drawer */}
      <Drawer
        title={
          selectedLead ? (
            <div className="flex items-center justify-between pr-4">
              <div className="flex items-center gap-3">
                <span className="text-lg font-bold text-white">{selectedLead.name}</span>
                <Tag color="volcano" className="font-extrabold text-xs">
                  Score {selectedLead.score}/100
                </Tag>
              </div>
            </div>
          ) : null
        }
        placement="right"
        width={560}
        onClose={() => setSelectedLead(null)}
        open={Boolean(selectedLead)}
        extra={
          <Button
            type="primary"
            onClick={() => setSelectedLead(null)}
            className="bg-blue-600 hover:bg-blue-500 text-xs font-semibold"
          >
            Create Outreach Proposal
          </Button>
        }
      >
        {selectedLead && (
          <div className="space-y-6 text-slate-200">
            {/* Legal Entity Card */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Building2 className="w-4 h-4 text-blue-400" />
                <span>Legal Requisites</span>
              </div>
              <p className="text-sm font-bold text-white">{selectedLead.legalName}</p>
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <span>Location: <strong className="text-slate-300">{selectedLead.city}, {selectedLead.country}</strong></span>
                <span>Tax INN: <strong className="text-slate-300">7701987654</strong></span>
              </div>
            </div>

            {/* AI Scoring Rationale */}
            <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-500/30 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" /> AI Qualification Rationale
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{selectedLead.reasoning}</p>
              <div className="pt-2 border-t border-blue-900/50 flex justify-between text-xs">
                <span className="text-slate-400">Matched Production Line:</span>
                <span className="font-bold text-cyan-300">{selectedLead.matchedSku}</span>
              </div>
            </div>

            {/* Marketplace Statistics */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-xs text-slate-400 block">Wildberries Catalog Size</span>
                <span className="text-xl font-bold text-white mt-1 block">{selectedLead.wbSkus} Active SKUs</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-xs text-slate-400 block">Total Buyer Reviews</span>
                <span className="text-xl font-bold text-white mt-1 block">{selectedLead.wbReviews.toLocaleString()}+ Reviews</span>
              </div>
            </div>

            {/* Decision Maker Contact */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white">{selectedLead.contactName}</h4>
                  <p className="text-xs text-slate-400">{selectedLead.contactRole}</p>
                </div>
                <Tag color="success" className="text-xs font-semibold m-0">
                  Verified Contact
                </Tag>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
                <div className="flex items-center gap-2">
                  <Send className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-cyan-400 font-semibold">{selectedLead.telegram}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-slate-300">{selectedLead.email}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
