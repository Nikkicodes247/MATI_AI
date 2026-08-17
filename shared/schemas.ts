import { z } from 'zod';

export const SeveritySchema = z.enum(['info', 'success', 'warning', 'danger']);
export type Severity = z.infer<typeof SeveritySchema>;

export const DomainSchema = z.enum(['crop', 'nutrient', 'irrigation', 'rotation', 'risk', 'market', 'soil']);
export type Domain = z.infer<typeof DomainSchema>;

export const EvidenceSchema = z.object({
  label: z.string(),
  value: z.union([z.string(), z.number()]),
  unit: z.string().optional(),
  source: z.string(),
  capturedAt: z.string(),
});
export type Evidence = z.infer<typeof EvidenceSchema>;

export const RecommendationActionSchema = z.object({
  label: z.string(),
  route: z.string().optional(),
  effect: z.string().optional(),
});
export type RecommendationAction = z.infer<typeof RecommendationActionSchema>;

export const RecommendationSchema = z.object({
  id: z.string(),
  farmId: z.string(),
  domain: DomainSchema,
  what: z.string(),
  why: z.array(z.string()),
  basedOn: z.array(EvidenceSchema),
  confidence: z.number().min(0).max(1),
  severity: SeveritySchema,
  action: RecommendationActionSchema.optional(),
  computedBy: z.enum(['rules', 'model', 'llm-summary']),
  createdAt: z.string(),
  validUntil: z.string(),
  status: z.enum(['active', 'acted', 'dismissed', 'expired']).default('active'),
});
export type Recommendation = z.infer<typeof RecommendationSchema>;

export const IngestPayloadSchema = z.object({
  deviceId: z.string(),
  farmId: z.string(),
  capturedAt: z.string(),
  metrics: z.record(z.string(), z.number()),
  battery: z.number().min(0).max(100),
  signal: z.number().min(0).max(100),
});
export type IngestPayload = z.infer<typeof IngestPayloadSchema>;

export const AddFarmSchema = z.object({
  nickname: z.string().optional(),
  khasra: z.string().min(1, 'Khasra number is required').max(25, 'Khasra number maximum 25 characters'),
  regionKey: z.string().min(1, 'Region is required'),
  areaHa: z.number().gt(0, 'Area must be greater than 0').max(1000),
  areaUnitPref: z.enum(['bigha', 'acre', 'hectare']).default('hectare'),
  currentCropId: z.string().nullable().optional(),
  plannedCropId: z.string().nullable().optional(),
});
export type AddFarmInput = z.infer<typeof AddFarmSchema>;
