"use client";

import { useState } from "react";
import { 
  MailCheck, Check, Edit3, X, Sparkles, Send, 
  Flame, Clock, ChevronRight, CheckCircle2, AlertCircle 
} from "lucide-react";

interface DraftMessage {
  id: string;
  leadName: string;
  country: string;
  recipient: string;
  recipientRole: string;
  channel: "TELEGRAM" | "EMAIL";
  leadScore: number;
  body: string;
  matchedSku: string;
}

export default function OutreachApprovalPage() {
  const [drafts, setDrafts] = useState<DraftMessage[]>([
    {
      id: "draft-1",
      leadName: "SOQ WAY Fashion",
      country: "Russia · Moscow",
      recipient: "@elena_soqway (Elena Smirnova)",
      recipientRole: "Founder",
      channel: "TELEGRAM",
      leadScore: 94,
      matchedSku: "Basic Oversize T-Shirt 200 GSM Cotton",
      body: "Здравствуйте, Елена! Увидели популярность ваших женских оверсайз футболок на Wildberries. Мы — трикотажная фабрика из Узбекистана, производим 100% гребенной хлопок 200 GSM. Можем снизить себестоимость вашей базовой футболки на 18-22% при сохранении премиум качества. Отправить расчет и наш оптовый каталог?"
    },
    {
      id: "draft-2",
      leadName: "Aura Minimalist Apparel",
      country: "Russia · Yekaterinburg",
      recipient: "@artem_aura (Artem Aurov)",
      recipientRole: "Purchasing Director",
      channel: "TELEGRAM",
      leadScore: 92,
      matchedSku: "Heavyweight Boxy Tee 240 GSM",
      body: "Здравствуйте, Артем! Обратили внимание на плотность и оверсайз крой ваших футболок на маркетплейсах. Производим плотный трикотаж 240 GSM (пенье компакт, 100% хлопок) напрямую с фабрики в Ташкенте. Можем изготовить тестовую партию под вашим брендом от 500 шт. Интересно ознакомиться с условиями?"
    },
    {
      id: "draft-3",
      leadName: "UrbanKnitwear KZ",
      country: "Kazakhstan · Almaty",
      recipient: "sourcing@urbanknit.kz (Dmitry V.)",
      recipientRole: "Head of Sourcing",
      channel: "EMAIL",
      leadScore: 88,
      matchedSku: "Classic Men's Pique Polo 220 GSM",
      body: "Здравствуйте, Дмитрий! Мы — фабрика по производству поло и базового трикотажа из Узбекистана. Предлагаем прямые оптовые поставки поло из качественного пике 220 GSM с удобной логистикой в Алматы. Хотели бы отправить наш актуальный прайс-лист и условия сотрудничества. Подскажите, актуально ли сейчас расширение пула фабрик?"
    }
  ]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState<string>("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleApprove = (id: string) => {
    const draft = drafts.find((d) => d.id === id);
    setDrafts((prev) => prev.filter((d) => d.id !== id));
    showToast(`✅ Approved & Dispatched message to ${draft?.recipient}`);
  };

  const handleReject = (id: string) => {
    setDrafts((prev) => prev.filter((d) => d.id !== id));
    showToast(`❌ Draft rejected and archived`);
  };

  const startEdit = (draft: DraftMessage) => {
    setEditingId(draft.id);
    setEditText(draft.body);
  };

  const saveEdit = (id: string) => {
    setDrafts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, body: editText } : d))
    );
    setEditingId(null);
    showToast(`✏️ Draft updated successfully`);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 px-4 py-3 rounded-xl bg-slate-900 border border-blue-500/40 text-white text-xs font-semibold shadow-2xl animate-fade-in flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-white">Outreach Approval Queue (HITL)</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              {drafts.length} Pending Review
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Review, edit, or one-click approve AI-generated cold outreach copy before dispatching to prospective buyers.
          </p>
        </div>
      </div>

      {/* Pending Drafts List */}
      {drafts.length === 0 ? (
        <div className="glass-panel p-16 rounded-2xl text-center flex flex-col items-center justify-center">
          <div className="p-4 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-white">All Outreach Drafts Cleared</h3>
          <p className="text-xs text-slate-400 max-w-sm mt-1">
            There are no pending outreach drafts requiring approval. Active discovery campaigns will generate new drafts shortly.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {drafts.map((draft) => (
            <div key={draft.id} className="glass-panel p-6 rounded-2xl space-y-4">
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-base text-white">{draft.leadName}</span>
                  <span className="text-xs text-slate-400">· {draft.country}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                    <Flame className="w-3 h-3" /> Score {draft.leadScore}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-cyan-400 font-semibold">
                    {draft.channel}
                  </span>
                  <span>Recipient: <strong className="text-slate-200">{draft.recipient}</strong></span>
                </div>
              </div>

              {/* Matched Factory Capability */}
              <div className="text-xs text-slate-300">
                <span className="text-slate-500">Target Match: </span>
                <span className="font-semibold text-blue-400">{draft.matchedSku}</span>
              </div>

              {/* Message Body or Editor */}
              {editingId === draft.id ? (
                <div className="space-y-3">
                  <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    rows={4}
                    className="w-full p-4 rounded-xl bg-slate-900 border border-blue-500 text-white text-xs leading-relaxed focus:outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setEditingId(null)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => saveEdit(draft.id)}
                      className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-200 leading-relaxed font-normal">
                  {draft.body}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => handleReject(draft.id)}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 border border-slate-800 text-xs font-semibold transition-all flex items-center gap-1.5"
                >
                  <X className="w-3.5 h-3.5" /> Reject
                </button>
                <button
                  onClick={() => startEdit(draft)}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold transition-all flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit Copy
                </button>
                <button
                  onClick={() => handleApprove(draft.id)}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-semibold shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> Approve & Dispatch
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
