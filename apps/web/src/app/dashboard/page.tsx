"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  Users, Flame, MailCheck, MessageSquare, TrendingUp, 
  ArrowUpRight, Target, ShoppingBag, Sparkles, CheckCircle2, ChevronRight,
  DollarSign, Award, ShieldCheck, Download, FileText, BarChart3, Clock, Truck, Zap
} from "lucide-react";
import { Modal, Button, Tag, Progress, Card, message as antdMessage } from "antd";

export default function DashboardOverviewPage() {
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const stats = [
    { 
      label: "Active Pipeline Revenue", 
      value: "$146,000", 
      change: "+28.4% this month", 
      subtext: "Avg deal: $5,200 USD",
      icon: DollarSign, 
      color: "text-emerald-400", 
      bg: "bg-emerald-500/10 border-emerald-500/20" 
    },
    { 
      label: "Qualified B2B Buyers", 
      value: "22", 
      change: "14 HOT Leads (Score 90+)", 
      subtext: "From 1,240 discovered",
      icon: Flame, 
      color: "text-amber-400", 
      bg: "bg-amber-500/10 border-amber-500/20" 
    },
    { 
      label: "Dispatched Fabric Samples", 
      value: "5", 
      change: "CDEK / DHL Express", 
      subtext: "80% test-to-order rate",
      icon: Truck, 
      color: "text-cyan-400", 
      bg: "bg-cyan-500/10 border-cyan-500/20" 
    },
    { 
      label: "Avg AI Sewing Line Match", 
      value: "89 / 100", 
      change: "High fabric compatibility", 
      subtext: "1536-dim pgvector",
      icon: Award, 
      color: "text-blue-400", 
      bg: "bg-blue-500/10 border-blue-500/20" 
    }
  ];

  const recentHotLeads = [
    {
      name: "SOQ WAY Fashion",
      country: "Russia · Moscow",
      score: 94,
      source: "Wildberries Top Seller",
      skuMatch: "Basic Oversize T-Shirt 200 GSM",
      contact: "Elena Smirnova (Founder)",
      channel: "WhatsApp (+7 999 123-45-67)",
      status: "SAMPLE_REQUESTED",
      potentialValue: "$12,400"
    },
    {
      name: "Aura Minimalist Apparel",
      country: "Russia · Yekaterinburg",
      score: 92,
      source: "Wildberries Storefront",
      skuMatch: "Heavyweight Boxy Tee 240 GSM",
      contact: "Artem Aurov (Purchasing)",
      channel: "Telegram (@artem_aura)",
      status: "QUALIFIED",
      potentialValue: "$8,800"
    },
    {
      name: "UrbanKnitwear KZ",
      country: "Kazakhstan · Almaty",
      score: 88,
      source: "Ozon Marketplace",
      skuMatch: "Classic Men's Pique Polo 220 GSM",
      contact: "Dmitry V. (Head of Sourcing)",
      channel: "WhatsApp (+7 701 555-43-21)",
      status: "CONTACTED",
      potentialValue: "$15,200"
    }
  ];

  const handleDownloadPdfReport = () => {
    antdMessage.success("Generating Monthly Factory Executive Summary PDF...");
    setTimeout(() => {
      setIsReportModalOpen(false);
      antdMessage.info("Executive Report exported to PDF successfully.");
    }, 1200);
  };

  return (
    <div className="space-y-8">
      {/* Top Banner Alert & Executive Action */}
      <div className="glass-panel p-6 rounded-2xl bg-gradient-to-r from-blue-950 via-slate-900 to-slate-900 border border-blue-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3.5 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 shadow-lg shadow-blue-500/10">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">ARSH Textile Factory · Executive AI Sales Intelligence</h2>
              <Tag color="cyan" className="font-bold text-[10px]">
                LIVE CAMPAIGN
              </Tag>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Active multi-channel discovery across Russia & Kazakhstan · Autonomous lead qualification & outreach approval
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            icon={<FileText className="w-4 h-4 inline" />}
            onClick={() => setIsReportModalOpen(true)}
            className="bg-slate-900 border-slate-700 text-slate-200 text-xs font-semibold h-9"
          >
            Executive Report
          </Button>
          <Link
            href="/dashboard/outreach"
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition-all flex items-center gap-2"
          >
            Approval Queue <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="glass-panel p-5 rounded-2xl border border-slate-800/90 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">{stat.label}</span>
                <div className={`p-2 rounded-xl border ${stat.bg} ${stat.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-black text-white tracking-tight">{stat.value}</h3>
                <div className="flex items-center justify-between mt-1 text-[11px]">
                  <span className="text-emerald-400 font-semibold">{stat.change}</span>
                  <span className="text-slate-500">{stat.subtext}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Offline Exhibition vs AI ROI Benchmarking Widget */}
      <div className="glass-panel p-6 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/20 via-slate-950 to-slate-950">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                Exhibition ROI & Cost Savings Benchmark
              </span>
            </div>
            <h3 className="text-lg font-bold text-white">
              AI Sales Intelligence Saved <span className="text-emerald-400">$18,355 USD</span> vs CPM Moscow Expo
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Traditional trade fair booth & delegation expenses average $18,500 for ~15 buyer contacts ($1,233/buyer). 
              Our autonomous AI agent acquired 22 verified wholesale brands for $145 total platform spend (<strong className="text-emerald-300">$6.59 / buyer</strong>).
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <div>
              <span className="text-[10px] text-slate-400 block uppercase">Traditional Expo CAC</span>
              <span className="text-base font-bold text-rose-400 mt-0.5 block">$1,233 / buyer</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block uppercase">AI Platform CAC</span>
              <span className="text-base font-bold text-emerald-400 mt-0.5 block">$6.59 / buyer</span>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <span className="text-[10px] text-slate-400 block uppercase">Cost Reduction</span>
              <span className="text-base font-black text-cyan-300 mt-0.5 block">99.4% Saved</span>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Hot Leads & Channel Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: High Priority Opportunities */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800">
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
                className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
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

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-400">{lead.potentialValue}</span>
                  <Link
                    href="/dashboard/leads"
                    className="px-3 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/30 text-xs font-semibold transition-all"
                  >
                    Manage Deal
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Discovery Channel Performance & Sewing Line Utilization */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-6">
          <div>
            <h3 className="text-base font-bold text-white mb-1">Discovery Channels</h3>
            <p className="text-xs text-slate-400 mb-5">Source conversion to qualified leads</p>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                  <span>Wildberries Storefronts</span>
                  <span className="font-bold text-white">50% (14 buyers)</span>
                </div>
                <Progress percent={50} showInfo={false} strokeColor="#3b82f6" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                  <span>Ozon Clothing Brands</span>
                  <span className="font-bold text-white">21% (6 buyers)</span>
                </div>
                <Progress percent={21} showInfo={false} strokeColor="#06b6d4" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                  <span>Telegram B2B Groups</span>
                  <span className="font-bold text-white">18% (5 buyers)</span>
                </div>
                <Progress percent={18} showInfo={false} strokeColor="#818cf8" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                  <span>Meta WhatsApp Inbound</span>
                  <span className="font-bold text-white">11% (3 buyers)</span>
                </div>
                <Progress percent={11} showInfo={false} strokeColor="#10b981" />
              </div>
            </div>
          </div>

          {/* Sewing Line Capacity Bookings */}
          <div className="pt-4 border-t border-slate-800">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
              Sewing Line Capacity Booked
            </h4>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Basic T-Shirts (200 GSM):</span>
                <span className="font-bold text-cyan-300">68% Booked</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Polo Shirts (220 GSM):</span>
                <span className="font-bold text-cyan-300">45% Booked</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Heavyweight Hoodies (340 GSM):</span>
                <span className="font-bold text-amber-400">82% Booked</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Exportable Monthly Executive Summary Modal */}
      <Modal
        title={
          <div className="text-white font-bold text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-400" />
            <span>ARSH Textile Factory · Monthly Executive Summary</span>
          </div>
        }
        open={isReportModalOpen}
        onCancel={() => setIsReportModalOpen(false)}
        footer={null}
        width={600}
      >
        <div className="space-y-5 pt-3 text-slate-200 text-xs">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Reporting Period:</span>
              <strong className="text-white">August 2026 (Q3 Discovery Pilot)</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Target Geographies:</span>
              <strong className="text-white">Russia, Kazakhstan, Uzbekistan</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Total Pipeline Value:</span>
              <strong className="text-emerald-400 font-bold">$146,000 USD (22 Active Deals)</strong>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-white text-sm">Key Executive Highlights:</h4>
            <ul className="list-disc list-inside space-y-1.5 text-slate-300">
              <li>Acquired 22 qualified wholesale brands via autonomous AI scraper & vector matching.</li>
              <li>Dispatched 5 physical fabric sample orders via CDEK Express to Moscow & Almaty.</li>
              <li>Generated <strong>$18,355 USD in marketing cost savings</strong> compared to physical CPM Moscow trade fair booths.</li>
              <li>WhatsApp Cloud API interactive CTA templates achieved <strong>38% reply rate</strong> among buyers.</li>
            </ul>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <Button onClick={() => setIsReportModalOpen(false)} className="text-xs">
              Close
            </Button>
            <Button
              type="primary"
              icon={<Download className="w-3.5 h-3.5 inline" />}
              onClick={handleDownloadPdfReport}
              className="bg-blue-600 hover:bg-blue-500 text-xs font-semibold"
            >
              Export PDF Report
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
