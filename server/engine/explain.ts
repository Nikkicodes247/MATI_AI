import { Recommendation, Evidence, Severity, Domain } from '../../shared/schemas.js';

export interface BuildEnvelopeOptions {
  id?: string;
  farmId: string;
  domain: Domain;
  what: string;
  why: string[];
  basedOn: Evidence[];
  confidence?: number;
  severity: Severity;
  action?: { label: string; route?: string; effect?: string };
  computedBy?: 'rules' | 'model' | 'llm-summary';
  validHours?: number;
}

export function buildRecommendationEnvelope(opts: BuildEnvelopeOptions): Recommendation {
  if (!opts.basedOn || opts.basedOn.length === 0) {
    throw new Error(
      'Cannot emit Recommendation envelope: basedOn evidence array is empty. Blueprint Phase 10 Rule 2: if the engine cannot explain it, the engine does not emit it.'
    );
  }

  if (!opts.why || opts.why.length === 0) {
    throw new Error(
      'Cannot emit Recommendation envelope: why reason array is empty. Blueprint Phase 10 Rule 2: if the engine cannot explain it, the engine does not emit it.'
    );
  }

  const now = new Date();
  const validUntilDate = new Date(now.getTime() + (opts.validHours || 24) * 3600 * 1000);

  // Confidence decay rule from Phase 10.3: confidence = base_confidence * freshness * completeness
  let confidence = opts.confidence ?? 0.85;
  if (opts.basedOn && opts.basedOn.length > 0) {
    const oldest = opts.basedOn.reduce((prev, curr) => {
      const prevTime = new Date(prev.capturedAt).getTime();
      const currTime = new Date(curr.capturedAt).getTime();
      return prevTime < currTime ? prev : curr;
    });

    const ageHours = (now.getTime() - new Date(oldest.capturedAt).getTime()) / (3600 * 1000);
    if (ageHours > 6) {
      confidence = Math.max(0.4, confidence * 0.8); // 20% penalty if data > 6h old
    }
  }

  return {
    id: opts.id || `rec_${opts.domain}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    farmId: opts.farmId,
    domain: opts.domain,
    what: opts.what,
    why: opts.why,
    basedOn: opts.basedOn,
    confidence: Number(confidence.toFixed(2)),
    severity: opts.severity,
    action: opts.action,
    computedBy: opts.computedBy || 'rules',
    createdAt: now.toISOString(),
    validUntil: validUntilDate.toISOString(),
    status: 'active',
  };
}
