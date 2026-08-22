import { UserRole, CampaignStatus, LeadStatus, LeadPriority, MessageChannel, ApprovalState } from "./enums.js";

export interface IOrganization {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  country: string;
  city?: string | null;
  productionCap?: string | null;
  moqDefault: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUser {
  id: string;
  organizationId: string;
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
}

export interface IProduct {
  id: string;
  organizationId: string;
  name: string;
  category: string;
  fabricType: string;
  gsm: number;
  basePriceUsd: number;
  moq: number;
  description?: string | null;
  createdAt: Date;
}

export interface ICampaign {
  id: string;
  organizationId: string;
  name: string;
  targetCountries: string[];
  targetCategories: string[];
  targetSources: string[];
  minLeadScore: number;
  dailyLimit: number;
  status: CampaignStatus;
  createdAt: Date;
}

export interface ICompany {
  id: string;
  organizationId: string;
  name: string;
  legalName?: string | null;
  innTaxId?: string | null;
  websiteUrl?: string | null;
  country: string;
  city?: string | null;
  estimatedSize?: string | null;
  isVerified: boolean;
  createdAt: Date;
}

export interface IContact {
  id: string;
  companyId: string;
  fullName: string;
  roleTitle?: string | null;
  email?: string | null;
  phone?: string | null;
  whatsappPhone?: string | null;
  telegramUsername?: string | null;
  instagramHandle?: string | null;
  linkedinUrl?: string | null;
  confidenceScore: number;
  createdAt: Date;
}

export interface ILead {
  id: string;
  organizationId: string;
  campaignId: string;
  companyId: string;
  assignedUserId?: string | null;
  status: LeadStatus;
  totalScore: number;
  priority: LeadPriority;
  matchedProduct?: string | null;
  notes?: string | null;
  company?: ICompany;
  primaryContact?: IContact | null;
  createdAt: Date;
}

export interface IMessage {
  id: string;
  conversationId: string;
  contactId?: string | null;
  channel: MessageChannel;
  subject?: string | null;
  body: string;
  approvalState: ApprovalState;
  aiIntent?: string | null;
  aiSentiment?: string | null;
  sentAt?: Date | null;
  createdAt: Date;
}
