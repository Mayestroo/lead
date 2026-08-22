"use client";

import { useState } from "react";
import { 
  Table, Tag, Drawer, Segmented, Button, Space, 
  Tooltip, Badge, Card, Modal, Form, Input, InputNumber, Select, message as antdMessage 
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { 
  Flame, Search, Filter, Phone, Mail, Send, Eye, 
  CheckCircle, ArrowRight, ShieldCheck, ChevronRight, X, 
  LayoutGrid, ListFilter, Sparkles, Building2, Globe, ExternalLink,
  FileText, Truck, DollarSign, PackageCheck, MessageSquare, Clock, Paperclip, CheckCheck
} from "lucide-react";

interface ChatMessage {
  id: string;
  direction: "INBOUND" | "OUTBOUND";
  channel: "WHATSAPP" | "TELEGRAM" | "EMAIL";
  text: string;
  timestamp: string;
  buttons?: string[];
  status?: "SENT" | "DELIVERED" | "READ";
}

interface LeadRecord {
  key: string;
  id: string;
  name: string;
  legalName: string;
  country: string;
  city: string;
  status: "QUALIFIED" | "CONTACTED" | "PRICE_SENT" | "SAMPLE_REQUESTED" | "SAMPLE_SHIPPED" | "WON" | "LOST";
  score: number;
  priority: "HOT" | "HIGH" | "MEDIUM" | "LOW";
  matchedSku: string;
  contactName: string;
  contactRole: string;
  telegram: string;
  phone: string;
  email: string;
  wbSkus: number;
  wbReviews: number;
  reasoning: string;
  createdAt: string;
  messages: ChatMessage[];
}

const initialLeads: LeadRecord[] = [
  {
    key: "1",
    id: "1",
    name: "SOQ WAY Fashion",
    legalName: "ООО 'СОК ВЕЙ ТРЕЙД'",
    country: "Russia",
    city: "Moscow",
    status: "SAMPLE_REQUESTED",
    score: 94,
    priority: "HOT",
    matchedSku: "Basic Oversize T-Shirt 200 GSM Cotton",
    contactName: "Elena Smirnova",
    contactRole: "Founder & Brand Owner",
    telegram: "@elena_soqway",
    phone: "+7 999 123-45-67",
    email: "brand@soqway.ru",
    wbSkus: 47,
    wbReviews: 12400,
    reasoning: "High sales volume on WB, exact 100% cotton oversize t-shirt match, requested fabric swatch card.",
    createdAt: "2026-08-21",
    messages: [
      {
        id: "m1",
        direction: "OUTBOUND",
        channel: "WHATSAPP",
        text: "Здравствуйте, Елена! Фабрика ARSH Textile предлагает прямой пошив базовых футболок 200 GSM от $2.20 FCA Ташкент.",
        timestamp: "10:14",
        buttons: ["📦 Получить образцы", "📋 Оптовый прайс", "💬 Связаться с цехом"],
        status: "READ"
      },
      {
        id: "m2",
        direction: "INBOUND",
        channel: "WHATSAPP",
        text: "Добрый день! Нажали 'Получить образцы'. Можете отправить тестовый комплект в Москву (офис на Пресненской)?",
        timestamp: "10:18"
      }
    ]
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
    phone: "+7 912 345-67-89",
    email: "opt@aurabrand.ru",
    wbSkus: 18,
    wbReviews: 5300,
    reasoning: "Premium streetwear brand with high rating. Seeks OEKO-TEX certified cotton supplier.",
    createdAt: "2026-08-20",
    messages: []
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
    phone: "+7 701 555-43-21",
    email: "sourcing@urbanknit.kz",
    wbSkus: 32,
    wbReviews: 8900,
    reasoning: "Major regional seller across Kaspi and WB. Looking for direct Uzbekistan factory pricing.",
    createdAt: "2026-08-19",
    messages: [
      {
        id: "m3",
        direction: "OUTBOUND",
        channel: "WHATSAPP",
        text: "Сәлеметсіз бе, Дмитрий! Фабрика ARSH Textile (Ташкент) предлагает оптовый пошив мужских поло 220 GSM пике от 500 шт.",
        timestamp: "Вчера 16:30",
        buttons: ["📦 Получить образцы", "📋 Оптовый прайс"],
        status: "DELIVERED"
      }
    ]
  }
];

export default function LeadsPage() {
  const [viewMode, setViewMode] = useState<"table" | "kanban">("table");
  const [leads, setLeads] = useState<LeadRecord[]>(initialLeads);
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Quotation & Sample Modal States
  const [quoteLead, setQuoteLead] = useState<LeadRecord | null>(null);
  const [sampleLead, setSampleLead] = useState<LeadRecord | null>(null);
  const [quoteForm] = Form.useForm();
  const [sampleForm] = Form.useForm();

  // WhatsApp 2-Way Chat State
  const [chatMessageInput, setChatMessageInput] = useState("");

  const handleSendWhatsAppMessage = (textToSend?: string) => {
    const text = textToSend || chatMessageInput;
    if (!text.trim() || !selectedLead) return;

    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      direction: "OUTBOUND",
      channel: "WHATSAPP",
      text,
      timestamp: "Just now",
      status: "SENT"
    };

    const updated = {
      ...selectedLead,
      messages: [...selectedLead.messages, newMsg]
    };

    setSelectedLead(updated);
    setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
    setChatMessageInput("");
    antdMessage.success("WhatsApp message dispatched via Meta Cloud API");
  };

  const handleGenerateQuote = (values: any) => {
    if (!quoteLead) return;
    const totalAmount = values.quantity * values.unitPrice;
    setLeads((prev) =>
      prev.map((l) => (l.id === quoteLead.id ? { ...l, status: "PRICE_SENT" } : l))
    );
    setQuoteLead(null);
    quoteForm.resetFields();
    antdMessage.success(`Generated official quotation: $${totalAmount.toLocaleString()} USD sent to ${quoteLead.name}`);
  };

  const handleShipSample = (values: any) => {
    if (!sampleLead) return;
    setLeads((prev) =>
      prev.map((l) => (l.id === sampleLead.id ? { ...l, status: "SAMPLE_SHIPPED" } : l))
    );
    setSampleLead(null);
    sampleForm.resetFields();
    antdMessage.success(`Sample dispatched via ${values.courierName} (Tracking: ${values.trackingCode || "CDEK-88124"})`);
  };

  const filteredLeads = leads.filter((lead) => {
    return (
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.legalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.matchedSku.toLowerCase().includes(searchQuery.toLowerCase())
    );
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
      title: "Matched Sewing Line",
      dataIndex: "matchedSku",
      key: "matchedSku",
      render: (sku: string) => (
        <span className="text-xs font-semibold text-cyan-300 bg-cyan-950/40 px-2.5 py-1 rounded-lg border border-cyan-800/40">
          {sku}
        </span>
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
          SAMPLE_SHIPPED: "indigo",
          WON: "green"
        };
        return (
          <Tag color={colorMap[status] || "default"} className="font-semibold px-2.5 py-0.5 rounded-full text-xs">
            {status.replace("_", " ")}
          </Tag>
        );
      }
    },
    {
      title: "Quick Action",
      key: "action",
      align: "right",
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<MessageSquare className="w-3.5 h-3.5 inline text-emerald-400" />}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedLead(record);
            }}
            className="text-xs bg-slate-900 border-slate-700 text-slate-300"
          >
            WhatsApp
          </Button>
          <Button
            size="small"
            type="primary"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedLead(record);
            }}
            className="text-xs bg-blue-600 hover:bg-blue-500"
          >
            Dossier
          </Button>
        </Space>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">B2B Deal Pipeline & Multi-Channel Intelligence</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage deals across Kanban stages, send Meta WhatsApp interactive CTA templates, and track sample shipments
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
              placeholder="Search companies or SKUs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500 w-64"
            />
          </div>
        </div>
      </div>

      {/* Table View */}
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
              <div key={stg} className="glass-panel p-4 rounded-2xl flex flex-col min-h-[520px] border border-slate-800 shadow-xl">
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

                      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                        <Button
                          size="small"
                          icon={<MessageSquare className="w-3 h-3 inline text-emerald-400" />}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedLead(lead);
                          }}
                          className="text-[11px] bg-slate-950 text-slate-300 border-slate-700"
                        >
                          WhatsApp
                        </Button>
                        <Button
                          size="small"
                          icon={<FileText className="w-3 h-3 inline" />}
                          onClick={(e) => {
                            e.stopPropagation();
                            setQuoteLead(lead);
                          }}
                          className="text-[11px] bg-slate-950 text-slate-300 border-slate-700"
                        >
                          Quote
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Slide-Over Lead Dossier & WhatsApp Live Chat Drawer */}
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
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800/50 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                WhatsApp 24h Session Active
              </span>
            </div>
          ) : null
        }
        placement="right"
        width={620}
        onClose={() => setSelectedLead(null)}
        open={Boolean(selectedLead)}
      >
        {selectedLead && (
          <div className="space-y-6 text-slate-200">
            {/* Contact & Decision-maker details */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 block">{selectedLead.contactRole}</span>
                <span className="text-sm font-bold text-white mt-0.5 block">{selectedLead.contactName}</span>
                <span className="text-xs text-slate-400">{selectedLead.phone || "+7 999 123-45-67"} · {selectedLead.telegram}</span>
              </div>
              <Button
                size="small"
                type="primary"
                icon={<FileText className="w-3.5 h-3.5 inline" />}
                onClick={() => setQuoteLead(selectedLead)}
                className="bg-blue-600 hover:bg-blue-500 text-xs"
              >
                Send Proposal
              </Button>
            </div>

            {/* 2-Way WhatsApp Chat Timeline */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  <MessageSquare className="w-4 h-4" /> WhatsApp Business Live Chat
                </div>
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Meta Cloud API v21.0
                </span>
              </div>

              {/* Chat Messages */}
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {selectedLead.messages.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-500">
                    No WhatsApp messages yet. Send an interactive factory template below!
                  </div>
                ) : (
                  selectedLead.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${m.direction === "OUTBOUND" ? "items-end" : "items-start"}`}
                    >
                      <div
                        className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                          m.direction === "OUTBOUND"
                            ? "bg-blue-600/90 text-white rounded-br-none"
                            : "bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none"
                        }`}
                      >
                        <p>{m.text}</p>

                        {/* Render Interactive Quick-Reply Buttons Preview */}
                        {m.buttons && (
                          <div className="mt-3 pt-2.5 border-t border-white/20 space-y-1.5">
                            {m.buttons.map((btn, idx) => (
                              <div
                                key={idx}
                                className="py-1 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white text-center cursor-pointer transition-colors"
                              >
                                {btn}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                        <span>{m.timestamp}</span>
                        {m.direction === "OUTBOUND" && <CheckCheck className="w-3 h-3 text-cyan-400" />}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Quick Reply Macros */}
              <div className="pt-2 border-t border-slate-800/80">
                <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1.5">1-Click Quick Macros:</span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => handleSendWhatsAppMessage("📦 Отправили каталог и видео производства футболок 200 GSM!")}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
                  >
                    📦 Отправить каталог PDF
                  </button>
                  <button
                    onClick={() => handleSendWhatsAppMessage("🚚 Образцы переданы в курьерскую службу CDEK. Трек-номер вышлем сегодня!")}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
                  >
                    🚚 Подтвердить отправку образцов
                  </button>
                  <button
                    onClick={() => handleSendWhatsAppMessage("🏷️ При заказе от 2000 шт действует специальная скидка 5%!")}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
                  >
                    🏷️ Скидка на партию
                  </button>
                </div>
              </div>

              {/* Freeform Message Composer Input */}
              <div className="flex gap-2 pt-2">
                <Input
                  placeholder="Type WhatsApp reply to buyer..."
                  value={chatMessageInput}
                  onChange={(e) => setChatMessageInput(e.target.value)}
                  onPressEnter={() => handleSendWhatsAppMessage()}
                  className="bg-slate-900 border-slate-800 text-slate-200 text-xs"
                />
                <Button
                  type="primary"
                  icon={<Send className="w-3.5 h-3.5 inline" />}
                  onClick={() => handleSendWhatsAppMessage()}
                  className="bg-emerald-600 hover:bg-emerald-500 text-xs"
                >
                  Send
                </Button>
              </div>
            </div>

            {/* AI Scoring Rationale */}
            <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-500/30 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" /> AI Qualification Rationale
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{selectedLead.reasoning}</p>
            </div>
          </div>
        )}
      </Drawer>

      {/* Commercial Quotation Modal */}
      <Modal
        title={
          <div className="text-white font-bold text-base flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Generate Official Commercial Offer for {quoteLead?.name}</span>
          </div>
        }
        open={Boolean(quoteLead)}
        onCancel={() => setQuoteLead(null)}
        footer={null}
        width={560}
      >
        <Form
          form={quoteForm}
          layout="vertical"
          onFinish={handleGenerateQuote}
          initialValues={{
            productName: quoteLead?.matchedSku || "Basic Oversize T-Shirt 200 GSM Cotton",
            quantity: 1000,
            unitPrice: 2.20,
            deliveryTerms: "FCA Tashkent, Uzbekistan",
            validDays: 14
          }}
          className="pt-4"
        >
          <Form.Item
            label={<span className="text-xs font-semibold text-slate-300">Selected Product Line</span>}
            name="productName"
          >
            <Input disabled className="bg-slate-900 border-slate-700 text-slate-300" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              label={<span className="text-xs font-semibold text-slate-300">Quantity (pcs)</span>}
              name="quantity"
              rules={[{ required: true }]}
            >
              <InputNumber min={500} step={500} className="w-full" />
            </Form.Item>

            <Form.Item
              label={<span className="text-xs font-semibold text-slate-300">Unit Price ($ USD / pc)</span>}
              name="unitPrice"
              rules={[{ required: true }]}
            >
              <InputNumber min={0.5} step={0.1} precision={2} className="w-full" />
            </Form.Item>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <Button onClick={() => setQuoteLead(null)} className="text-xs">
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" className="bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold">
              Generate & Dispatch Quote
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
