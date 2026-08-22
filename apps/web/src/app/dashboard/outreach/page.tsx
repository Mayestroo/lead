"use client";

import { useState } from "react";
import { Modal, Input, Button, Tag, Space, message as antdMessage } from "antd";
import { 
  MailCheck, Check, Edit3, X, Sparkles, Send, 
  Flame, Clock, ChevronRight, CheckCircle2, AlertCircle, MessageSquare 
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

  const [editingDraft, setEditingDraft] = useState<DraftMessage | null>(null);
  const [editText, setEditText] = useState("");

  const handleApprove = (draft: DraftMessage) => {
    setDrafts((prev) => prev.filter((d) => d.id !== draft.id));
    antdMessage.success(`Dispatched outreach to ${draft.recipient} via ${draft.channel}`);
  };

  const handleReject = (draft: DraftMessage) => {
    setDrafts((prev) => prev.filter((d) => d.id !== draft.id));
    antdMessage.info(`Rejected draft for ${draft.leadName}`);
  };

  const openEditor = (draft: DraftMessage) => {
    setEditingDraft(draft);
    setEditText(draft.body);
  };

  const saveEditAndApprove = () => {
    if (!editingDraft) return;
    setDrafts((prev) => prev.filter((d) => d.id !== editingDraft.id));
    setEditingDraft(null);
    antdMessage.success(`Updated and approved outreach message to ${editingDraft.recipient}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-white tracking-tight">Human-in-the-Loop Approval Queue</h2>
            <Tag color="volcano" className="font-extrabold text-xs px-2.5 py-0.5 rounded-full">
              {drafts.length} Pending Review
            </Tag>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Review, edit, or one-click approve AI-generated cold outreach copy before dispatching to prospective buyers
          </p>
        </div>
      </div>

      {/* Pending Drafts List */}
      {drafts.length === 0 ? (
        <div className="glass-panel p-16 rounded-2xl text-center flex flex-col items-center justify-center border border-slate-800">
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
            <div key={draft.id} className="glass-panel p-6 rounded-2xl space-y-4 border border-slate-800 shadow-xl">
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-base text-white">{draft.leadName}</span>
                  <span className="text-xs text-slate-400">· {draft.country}</span>
                  <Tag color="volcano" className="font-extrabold text-xs flex items-center gap-1 m-0">
                    <Flame className="w-3 h-3 inline" /> Score {draft.leadScore}
                  </Tag>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <Tag color={draft.channel === "TELEGRAM" ? "cyan" : "blue"} className="font-bold">
                    {draft.channel}
                  </Tag>
                  <span>Recipient: <strong className="text-slate-200">{draft.recipient}</strong></span>
                </div>
              </div>

              {/* Matched Factory Capability */}
              <div className="text-xs text-slate-300 flex items-center gap-2">
                <span className="text-slate-500">Target Match: </span>
                <span className="font-semibold text-cyan-300 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/40">
                  {draft.matchedSku}
                </span>
              </div>

              {/* Message Body */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-200 leading-relaxed">
                {draft.body}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  danger
                  onClick={() => handleReject(draft)}
                  icon={<X className="w-3.5 h-3.5 inline" />}
                  className="text-xs font-semibold"
                >
                  Reject
                </Button>
                <Button
                  onClick={() => openEditor(draft)}
                  icon={<Edit3 className="w-3.5 h-3.5 inline" />}
                  className="text-xs font-semibold bg-slate-900 text-slate-200 border-slate-700"
                >
                  Edit Copy
                </Button>
                <Button
                  type="primary"
                  onClick={() => handleApprove(draft)}
                  icon={<Check className="w-4 h-4 inline" />}
                  className="bg-blue-600 hover:bg-blue-500 text-xs font-semibold shadow-md shadow-blue-600/20"
                >
                  Approve & Dispatch
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Outreach Modal */}
      <Modal
        title={
          <div className="text-white font-bold text-base flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-blue-400" />
            <span>Edit Outreach Message to {editingDraft?.leadName}</span>
          </div>
        }
        open={Boolean(editingDraft)}
        onCancel={() => setEditingDraft(null)}
        footer={[
          <Button key="cancel" onClick={() => setEditingDraft(null)} className="text-xs">
            Cancel
          </Button>,
          <Button
            key="save"
            type="primary"
            onClick={saveEditAndApprove}
            className="bg-blue-600 hover:bg-blue-500 text-xs font-semibold"
          >
            Save & Approve Dispatch
          </Button>
        ]}
        width={640}
      >
        {editingDraft && (
          <div className="py-4 space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Channel: <strong className="text-cyan-400">{editingDraft.channel}</strong></span>
              <span>Recipient: <strong className="text-slate-200">{editingDraft.recipient}</strong></span>
            </div>

            <Input.TextArea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              rows={6}
              className="bg-slate-900 border-slate-700 text-white text-xs leading-relaxed"
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
