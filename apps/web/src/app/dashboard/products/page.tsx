"use client";

import { useState } from "react";
import { Shirt, Plus, Tag, Layers, CheckCircle2, DollarSign, Package } from "lucide-react";

export default function ProductsCatalogPage() {
  const [products] = useState([
    {
      id: "p1",
      name: "Basic Oversize T-Shirt 200 GSM",
      category: "T-Shirts",
      fabric: "100% Combed Cotton, Single Jersey",
      gsm: 200,
      basePrice: "$2.20",
      moq: 500,
      colors: ["Black", "White", "Navy", "Anthracite"],
      variants: "S, M, L, XL, XXL",
      description: "High quality heavyweight combed cotton oversize t-shirt, pre-shrunk, ideal for streetwear brands and marketplace sellers."
    },
    {
      id: "p2",
      name: "Classic Men's Polo Shirt 220 GSM",
      category: "Polo",
      fabric: "100% Cotton Pique",
      gsm: 220,
      basePrice: "$3.40",
      moq: 500,
      colors: ["Black", "Burgundy", "Navy", "White"],
      variants: "M, L, XL, XXL",
      description: "Classic collar pique polo shirt with durable mother-of-pearl buttons."
    },
    {
      id: "p3",
      name: "Heavyweight Boxy Hoodie 340 GSM",
      category: "Hoodies",
      fabric: "3-Thread Fleece 80/20 Cotton-Poly",
      gsm: 340,
      basePrice: "$6.80",
      moq: 300,
      colors: ["Black", "Vintage Grey", "Forest Green"],
      variants: "S, M, L, XL",
      description: "Ultra-heavyweight premium hoodie with double-layer hood and custom kangaroo pocket."
    }
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Factory Product Catalog</h2>
          <p className="text-xs text-slate-400">
            Define active sewing lines, fabric weights (GSM), and unit price tiers used by AI vector semantic matching
          </p>
        </div>

        <button className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition-all flex items-center gap-2">
          <Plus className="w-4 h-4" />
          <span>Add New Product Line</span>
        </button>
      </div>

      {/* Product Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((prod) => (
          <div key={prod.id} className="glass-panel p-6 rounded-2xl flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  <Shirt className="w-6 h-6" />
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {prod.basePrice} / unit
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">{prod.name}</h3>
                <p className="text-xs text-cyan-400 font-medium">{prod.category} · {prod.fabric}</p>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">{prod.description}</p>
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-800 text-xs text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-500">Fabric Weight:</span>
                <span className="font-semibold text-white">{prod.gsm} GSM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Standard MOQ:</span>
                <span className="font-semibold text-white">{prod.moq} pcs</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Available Colors:</span>
                <span className="font-semibold text-slate-300">{prod.colors.join(", ")}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
