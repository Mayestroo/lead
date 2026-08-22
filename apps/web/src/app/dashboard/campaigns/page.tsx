"use client";

import { useState } from "react";
import { Target, Plus, Play, Pause, CheckCircle, Sparkles, Globe, Layers, ArrowRight } from "lucide-react";

export default function CampaignsPage() {
  const [showModal, setShowModal] = useState(false);
  const [campaignName, setCampaignName] = useState("");
  const [targetCategory, setTargetCategory] = useState("T-Shirts & Knitwear");
  const [targetCountry, setTargetCountry] = useState("Russia");
  const [dailyLimit, setDailyLimit] = useState(50);

  const [campaigns, setCampaigns] = useState([
    {
      id: "camp-1",
      name: "Russia - WB & Ozon Knitwear Sellers Q3",
      targetCountries: ["Russia", "Kazakhstan"],
      categories: ["Women's Clothing", "Basic T-Shirts"],
      sources: ["WILDBERRIES", "OZON", "GOOGLE"],
      status: "ACTIVE",
      discovered: 1240,
      qualified: 84,
      createdAt: "2026-08-20"
    },
    {
      id: "camp-2",
      name: "Kazakhstan - Almaty Fashion Brands Pilot",
      targetCountries: ["Kazakhstan"],
      categories: ["Polo Shirts", "Hoodies"],
      sources: ["GOOGLE", "TELEGRAM"],
      status: "PAUSED",
      discovered: 320,
      qualified: 19,
      createdAt: "2026-08-15"
    }
  ]);

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    const newCamp = {
      id: `camp-${Date.now()}`,
      name: campaignName || "New Textile Discovery Campaign",
      targetCountries: [targetCountry],
      categories: [targetCategory],
      sources: ["WILDBERRIES", "GOOGLE", "TELEGRAM"],
      status: "ACTIVE",
      discovered: 0,
      qualified: 0,
      createdAt: "Just now"
    };
    setCampaigns([newCamp, ...campaigns]);
    setShowModal(false);
    setCampaignName("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Discovery Campaigns</h2>
          <p className="text-xs text-slate-400">Configure target geographies, categories, and marketplace scrapers for autonomous buyer acquisition</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Launch New Campaign</span>
        </button>
      </div>

      {/* Campaigns List */}
      <div className="grid grid-cols-1 gap-4">
        {campaigns.map((camp) => (
          <div key={camp.id} className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h3 className="text-base font-bold text-white">{camp.name}</h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    camp.status === "ACTIVE"
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : "bg-slate-800 text-slate-400 border-slate-700"
                  }`}
                >
                  {camp.status}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Globe className="w-3.5 h-3.5 text-blue-400" />
                  {camp.targetCountries.join(", ")}
                </span>
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Layers className="w-3.5 h-3.5 text-cyan-400" />
                  {camp.categories.join(", ")}
                </span>
                <span>Sources: <strong className="text-slate-300">{camp.sources.join(", ")}</strong></span>
              </div>
            </div>

            {/* Metrics & Actions */}
            <div className="flex items-center gap-6 self-end md:self-center">
              <div className="text-right">
                <span className="text-[11px] text-slate-500 block">Discovered</span>
                <span className="text-sm font-bold text-white">{camp.discovered}</span>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-slate-500 block">HOT Qualified</span>
                <span className="text-sm font-bold text-amber-400">{camp.qualified}</span>
              </div>
              <button className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors">
                {camp.status === "ACTIVE" ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Campaign Creation Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-panel p-8 rounded-2xl border border-slate-800 shadow-2xl relative">
            <h3 className="text-lg font-bold text-white mb-2">Create Lead Discovery Campaign</h3>
            <p className="text-xs text-slate-400 mb-6">Target online marketplace sellers and apparel brands</p>

            <form onSubmit={handleCreateCampaign} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Campaign Name</label>
                <input
                  type="text"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  placeholder="e.g. Russia - Oversize Hoodies Sellers Q4"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target Country</label>
                  <select
                    value={targetCountry}
                    onChange={(e) => setTargetCountry(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500"
                  >
                    <option value="Russia">Russia (Moscow, SPb)</option>
                    <option value="Kazakhstan">Kazakhstan (Almaty, Astana)</option>
                    <option value="Kyrgyzstan">Kyrgyzstan (Bishkek)</option>
                    <option value="Uzbekistan">Uzbekistan (Tashkent)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Product Category</label>
                  <select
                    value={targetCategory}
                    onChange={(e) => setTargetCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500"
                  >
                    <option value="T-Shirts & Knitwear">T-Shirts & Knitwear</option>
                    <option value="Hoodies & Sweatshirts">Hoodies & Sweatshirts</option>
                    <option value="Polo Shirts">Polo Shirts</option>
                    <option value="Underwear & Basics">Underwear & Basics</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Daily Discovery Limit</label>
                <input
                  type="number"
                  value={dailyLimit}
                  onChange={(e) => setDailyLimit(Number(e.target.value))}
                  min={10}
                  max={200}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20"
                >
                  Launch Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
