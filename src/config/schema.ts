import { z } from 'zod';

export const MV1Schema = z.object({
  type: z.string(),
  artstyle: z.string(),
  narrative: z.string(),
  avatar_url: z.string(),
  avatar_name: z.string(),
  avatar_description: z.string(),
  webhook_url: z.url().optional(),
});

export const MV2Schema = z.object({
  type: z.string(),
  artstyle: z.string(),
  narrative: z.string(),
  avatar_url: z.string(),
  avatar2_url: z.string(),
  avatar_name: z.string(),
  avatar2_name: z.string(),
  avatar_description: z.string(),
  avatar2_description: z.string(),
  webhook_url: z.url().optional(),
});

export const CA1Schema = z.object({
  type: z.string(),
  artstyle: z.string(),
  narrative: z.string(),
  avatar_url: z.string(),
  avatar_name: z.string(),
  avatar_description: z.string(),
  webhook_url: z.url().optional(),
});

export const CA2Schema = z.object({
  type: z.string(),
  artstyle: z.string(),
  narrative: z.string(),
  avatar_url: z.string(),
  avatar2_url: z.string(),
  avatar_name: z.string(),
  avatar2_name: z.string(),
  avatar_description: z.string(),
  avatar2_description: z.string(),
  webhook_url: z.url().optional(),
});

export const MMVSchema = z.object({
  type: z.string(),
  artstyle: z.string(),
  narrative: z.string(),
  avatar_url: z.string(),
  avatar_name: z.string(),
  avatar_description: z.string(),
  webhook_url: z.url().optional(),
});

export const PNVSchema = z.object({
  narrative: z.string(),
  artstyle: z.string(),
  webhook_url: z.url().optional(),
});

export const TCRSchema = z.object({
  project_name: z.string(),
  user_input: z.string(),
  webhook_url: z.url().optional(),
});

export type MV1 = z.infer<typeof MV1Schema>;
export type MV2 = z.infer<typeof MV2Schema>;
export type CA1 = z.infer<typeof CA1Schema>;
export type CA2 = z.infer<typeof CA2Schema>;
export type MMV = z.infer<typeof MMVSchema>;
export type PNV = z.infer<typeof PNVSchema>;
export type TCR = z.infer<typeof TCRSchema>;
