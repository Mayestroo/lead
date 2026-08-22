import { z } from "zod";

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export type LoginDto = z.infer<typeof LoginSchema>;

export const CreateCampaignSchema = z.object({
  name: z.string().min(3),
  targetCountries: z.array(z.string()).min(1),
  targetCategories: z.array(z.string()).min(1),
  targetSources: z.array(z.string()).min(1),
  minLeadScore: z.number().int().min(0).max(100).default(65),
  dailyLimit: z.number().int().min(1).max(500).default(50)
});

export type CreateCampaignDto = z.infer<typeof CreateCampaignSchema>;

export const UpdateLeadStatusSchema = z.object({
  status: z.string(),
  notes: z.string().optional()
});

export type UpdateLeadStatusDto = z.infer<typeof UpdateLeadStatusSchema>;

export const ApproveOutreachSchema = z.object({
  editedBody: z.string().optional().nullable(),
  approvedChannel: z.string().optional()
});

export type ApproveOutreachDto = z.infer<typeof ApproveOutreachSchema>;

export const CreateQuotationSchema = z.object({
  leadId: z.string().uuid(),
  currency: z.string().default("USD"),
  deliveryTerms: z.string().default("FCA Tashkent"),
  validDays: z.number().int().default(14),
  items: z.array(
    z.object({
      productId: z.string().uuid(),
      quantity: z.number().int().min(1),
      unitPrice: z.number().min(0.01)
    })
  ).min(1)
});

export type CreateQuotationDto = z.infer<typeof CreateQuotationSchema>;
