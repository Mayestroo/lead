"use client";

import { useState } from "react";
import { Modal, Form, Input, Select, InputNumber, Button, Tag, Space, message as antdMessage } from "antd";
import { 
  Target, Plus, Play, Pause, CheckCircle, Sparkles, 
  Globe, Layers, ArrowRight, ShieldAlert, BarChart3 
} from "lucide-react";

interface CampaignItem {
  id: string;
  name: string;
  targetCountries: string[];
  categories: string[];
  sources: string[];
  status: "ACTIVE" | "PAUSED" | "COMPLETED";
  discovered: number;
  qualified: number;
  createdAt: string;
}

export default function CampaignsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const [campaigns, setCampaigns] = useState<CampaignItem[]>([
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

  const handleCreate = (values: any) => {
    const newCamp: CampaignItem = {
      id: `camp-${Date.now()}`,
      name: values.name,
      targetCountries: values.targetCountries,
      categories: values.categories,
      sources: values.sources || ["WILDBERRIES", "GOOGLE", "TELEGRAM"],
      status: "ACTIVE",
      discovered: 0,
      qualified: 0,
      createdAt: "Just now"
    };

    setCampaigns([newCamp, ...campaigns]);
    setIsModalOpen(false);
    form.resetFields();
    antdMessage.success(`Launched new campaign: ${newCamp.name}`);
  };

  const toggleStatus = (id: string) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: c.status === "ACTIVE" ? "PAUSED" : "ACTIVE" } : c
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Autonomous Discovery Campaigns</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure target geographies, marketplace scrapers, and AI daily prospect acquisition limits
          </p>
        </div>

        <Button
          type="primary"
          icon={<Plus className="w-4 h-4 inline" />}
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-500 text-xs font-semibold h-10 px-4"
        >
          Launch New Campaign
        </Button>
      </div>

      {/* Campaigns List */}
      <div className="grid grid-cols-1 gap-4">
        {campaigns.map((camp) => (
          <div
            key={camp.id}
            className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-800 shadow-xl"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h3 className="text-base font-bold text-white">{camp.name}</h3>
                <Tag color={camp.status === "ACTIVE" ? "success" : "default"} className="font-semibold text-xs m-0">
                  {camp.status}
                </Tag>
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
              <Button
                onClick={() => toggleStatus(camp.id)}
                icon={camp.status === "ACTIVE" ? <Pause className="w-3.5 h-3.5 inline" /> : <Play className="w-3.5 h-3.5 inline" />}
                className="bg-slate-900 border-slate-700 text-slate-300"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Ant Design Modal Form */}
      <Modal
        title={
          <div className="text-white font-bold text-base flex items-center gap-2">
            <Target className="w-4 h-4 text-blue-400" />
            <span>Launch New Discovery Campaign</span>
          </div>
        }
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={560}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreate}
          initialValues={{
            targetCountries: ["Russia"],
            categories: ["Basic T-Shirts"],
            sources: ["WILDBERRIES", "OZON", "GOOGLE"],
            dailyLimit: 50
          }}
          className="pt-4"
        >
          <Form.Item
            label={<span className="text-xs font-semibold text-slate-300">Campaign Name</span>}
            name="name"
            rules={[{ required: true, message: "Please enter campaign name" }]}
          >
            <Input placeholder="e.g. Russia - Oversize Hoodies Sellers Q4" />
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-300">Target Geographies</span>}
            name="targetCountries"
            rules={[{ required: true }]}
          >
            <Select
              mode="multiple"
              options={[
                { label: "Russia (Moscow, SPb)", value: "Russia" },
                { label: "Kazakhstan (Almaty, Astana)", value: "Kazakhstan" },
                { label: "Kyrgyzstan (Bishkek)", value: "Kyrgyzstan" },
                { label: "Uzbekistan (Tashkent)", value: "Uzbekistan" }
              ]}
            />
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-300">Product Categories</span>}
            name="categories"
            rules={[{ required: true }]}
          >
            <Select
              mode="multiple"
              options={[
                { label: "Basic T-Shirts", value: "Basic T-Shirts" },
                { label: "Women's Clothing", value: "Women's Clothing" },
                { label: "Polo Shirts", value: "Polo Shirts" },
                { label: "Hoodies & Sweatshirts", value: "Hoodies & Sweatshirts" },
                { label: "Underwear & Basics", value: "Underwear & Basics" }
              ]}
            />
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-300">Discovery Sources</span>}
            name="sources"
          >
            <Select
              mode="multiple"
              options={[
                { label: "Wildberries Marketplace", value: "WILDBERRIES" },
                { label: "Ozon Marketplace", value: "OZON" },
                { label: "Google / Yandex Search", value: "GOOGLE" },
                { label: "Telegram Wholesale Groups", value: "TELEGRAM" }
              ]}
            />
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-300">Daily Ingestion Limit</span>}
            name="dailyLimit"
          >
            <InputNumber min={10} max={200} className="w-full" />
          </Form.Item>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <Button onClick={() => setIsModalOpen(false)} className="text-xs">
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" className="bg-blue-600 hover:bg-blue-500 text-xs font-semibold">
              Launch Campaign
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
