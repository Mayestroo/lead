import Link from "next/link";
import { ArrowRight, Bot, Target, ShieldCheck, Sparkles, Factory, Layers, MessageSquareCheck } from "lucide-react";

export default function HomePage() {
  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden">
      {/* Background Decorative Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[45vw] h-[45vw] rounded-full bg-blue-600/15 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-cyan-600/15 blur-[120px] pointer-events-none" />

      {/* Header Navigation */}
      <header className="relative z-10 border-b border-slate-800/80 bg-slate-950/40 backdrop-blur-md px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/20">
            <Factory className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-lg text-white tracking-tight">ARSH Textile LeadAI</span>
            <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">B2B Sales Agent</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/dashboard"
            className="text-sm font-medium px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-all shadow-md shadow-blue-600/20 flex items-center gap-2"
          >
            Launch CRM <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-6xl mx-auto px-6 py-20 text-center flex flex-col items-center justify-center flex-1">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs font-medium text-blue-400 mb-8 shadow-inner">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Autonomous Wholesale Acquisition for Textile & Garment Mills</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight max-w-4xl leading-[1.15] mb-6">
          Find Wholesale Apparel Buyers with an <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-cyan-400 to-indigo-400">Autonomous AI Sales Force</span>
        </h1>

        <p className="text-base sm:text-xl text-slate-400 max-w-2xl mb-10 leading-relaxed font-normal">
          Directly prospect high-volume clothing brands, Wildberries & Ozon top sellers, and CIS retail chains. Matched to your factory sewing lines and delivered with Human-in-the-Loop outreach.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center max-w-md">
          <Link
            href="/dashboard"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-semibold shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
          >
            Open Factory CRM <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/dashboard/campaigns"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-slate-800 font-semibold transition-all"
          >
            New Discovery Campaign
          </Link>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 text-left w-full">
          <div className="glass-panel p-6 rounded-2xl">
            <div className="p-3 w-fit rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 mb-4">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Multi-Source Discovery</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Scrapes apparel brands across Wildberries, Ozon, Google, and public B2B Telegram wholesale groups with instant tax ID deduplication.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl">
            <div className="p-3 w-fit rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 mb-4">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Vector Capability Matching</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Semantically evaluates buyer catalog items against your factory GSM, cotton yarn types, and active sewing capacity with 0-100 scoring.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl">
            <div className="p-3 w-fit rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-4">
              <MessageSquareCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Human-in-the-Loop CRM</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              AI writes tailored Russian & English commercial offers. Sales managers review, edit, or approve with one click before dispatch.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-800/80 bg-slate-950/60 px-8 py-6 text-center text-xs text-slate-500">
        AI Sales Agent Platform for Textile Factories &copy; 2026. Architected for High-Volume B2B Manufacturing.
      </footer>
    </div>
  );
}
