import { z } from "zod";

export const extractedItemSchema = z.object({
  name: z.string().min(1),
  grams: z.number().positive().nullable(),
  confidence: z.number().min(0).max(1).default(0.7),
  notes: z.string().optional()
});

export const extractResponseSchema = z.object({
  items: z.array(extractedItemSchema).min(1),
  warnings: z.array(z.string()).default([])
});

export const analyzeTextSchema = z.object({
  text: z.string().min(1)
});

export const previewItemSchema = z.object({
  productId: z.string().nullable(),
  nameRaw: z.string().min(1),
  nameNormalized: z.string().min(1),
  grams: z.number().positive().nullable(),
  kcal: z.number().nonnegative(),
  protein: z.number().nonnegative(),
  fat: z.number().nonnegative(),
  carbs: z.number().nonnegative(),
  confidence: z.number().min(0).max(1),
  rangeMin: z.number().nonnegative().nullable(),
  rangeMax: z.number().nonnegative().nullable(),
  needsUserConfirm: z.boolean(),
  notes: z.string().nullable().optional()
});

export const previewPayloadSchema = z.object({
  sourceText: z.string().min(1),
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  warnings: z.array(z.string()).default([]),
  items: z.array(previewItemSchema).min(1)
});

export const patchEntrySchema = z.object({
  sourceText: z.string().min(1).optional(),
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  items: z.array(previewItemSchema).min(1).optional()
});

