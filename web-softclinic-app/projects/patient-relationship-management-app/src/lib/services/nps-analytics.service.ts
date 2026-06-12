import { Injectable } from '@angular/core';
import { NpsCategory, NpsTrendPoint } from '../models/feedback.model';

/** Boundary constants for NPS scoring per Bain & Company standard. */
const NPS_PROMOTER_MIN = 9;
const NPS_PASSIVE_MIN = 7;

export interface NpsBreakdown {
  promoterCount: number;
  passiveCount: number;
  detractorCount: number;
  totalRespondents: number;
  promoterPct: number;
  passivePct: number;
  detractorPct: number;
  /** Net Promoter Score = %Promoters − %Detractors (–100 to +100), null when no data. */
  npsScore: number | null;
}

/**
 * Pure utility service for Net Promoter Score (NPS) calculation.
 * All methods are side-effect-free. This service holds no state.
 *
 * NPS Rules (Bain & Company standard):
 *   Promoters  = score 9–10
 *   Passives   = score 7–8
 *   Detractors = score 0–6
 *   NPS        = %Promoters − %Detractors  (range: −100 to +100)
 */
@Injectable({ providedIn: 'root' })
export class NpsAnalyticsService {

  /**
   * Classify a single NPS score (0–10) into a category.
   * Returns null for out-of-range or non-numeric values.
   */
  categorize(score: number | null | undefined): NpsCategory | null {
    if (score == null || !Number.isFinite(score)) return null;
    const n = Math.round(score);
    if (n < 0 || n > 10) return null;
    if (n >= NPS_PROMOTER_MIN) return 'Promoter';
    if (n >= NPS_PASSIVE_MIN) return 'Passive';
    return 'Detractor';
  }

  /**
   * Calculate full NPS breakdown from a raw array of 0–10 scores.
   * Skips null/undefined/out-of-range values.
   * Returns npsScore = null when there are no valid respondents.
   */
  breakdown(scores: Array<number | null | undefined>): NpsBreakdown {
    const valid = (scores || []).filter(
      (s) => s != null && Number.isFinite(s) && (s as number) >= 0 && (s as number) <= 10
    ) as number[];

    const total = valid.length;
    if (total === 0) {
      return {
        promoterCount: 0,
        passiveCount: 0,
        detractorCount: 0,
        totalRespondents: 0,
        promoterPct: 0,
        passivePct: 0,
        detractorPct: 0,
        npsScore: null,
      };
    }

    let promoters = 0;
    let passives = 0;
    let detractors = 0;

    for (const s of valid) {
      const n = Math.round(s);
      if (n >= NPS_PROMOTER_MIN) promoters++;
      else if (n >= NPS_PASSIVE_MIN) passives++;
      else detractors++;
    }

    const promoterPct = (promoters / total) * 100;
    const passivePct = (passives / total) * 100;
    const detractorPct = (detractors / total) * 100;
    const npsScore = Math.round(promoterPct - detractorPct);

    return {
      promoterCount: promoters,
      passiveCount: passives,
      detractorCount: detractors,
      totalRespondents: total,
      promoterPct: parseFloat(promoterPct.toFixed(2)),
      passivePct: parseFloat(passivePct.toFixed(2)),
      detractorPct: parseFloat(detractorPct.toFixed(2)),
      npsScore,
    };
  }

  /**
   * Compute NPS from pre-aggregated counts (useful when raw scores are not available).
   * Returns null when totalRespondents is 0.
   */
  fromCounts(
    promoterCount: number,
    passiveCount: number,
    detractorCount: number
  ): number | null {
    const total = promoterCount + passiveCount + detractorCount;
    if (total === 0) return null;
    const promoterPct = (promoterCount / total) * 100;
    const detractorPct = (detractorCount / total) * 100;
    return Math.round(promoterPct - detractorPct);
  }

  /**
   * Format an NPS score for display.
   * Returns the score with sign (+42, −15, 0) or '—' when null.
   */
  formatNps(npsScore: number | null | undefined): string {
    if (npsScore == null || !Number.isFinite(npsScore)) return '—';
    const n = Math.round(npsScore);
    if (n > 0) return `+${n}`;
    return `${n}`;
  }

  /**
   * Return a CSS color class based on NPS score for UI indicator badges.
   *   >= 50  → 'nps-excellent'
   *   >= 20  → 'nps-good'
   *   >= 0   → 'nps-neutral'
   *   < 0    → 'nps-poor'
   *   null   → 'nps-unknown'
   */
  scoreClass(npsScore: number | null | undefined): string {
    if (npsScore == null || !Number.isFinite(npsScore)) return 'nps-unknown';
    const n = Math.round(npsScore);
    if (n >= 50) return 'nps-excellent';
    if (n >= 20) return 'nps-good';
    if (n >= 0) return 'nps-neutral';
    return 'nps-poor';
  }

  /**
   * Build ngx-charts bar-data series for NPS breakdown (Promoter/Passive/Detractor % bars).
   */
  toNpsBreakdownChartData(bd: NpsBreakdown): { name: string; value: number }[] {
    return [
      { name: 'Promoters', value: parseFloat(bd.promoterPct.toFixed(1)) },
      { name: 'Passives', value: parseFloat(bd.passivePct.toFixed(1)) },
      { name: 'Detractors', value: parseFloat(bd.detractorPct.toFixed(1)) },
    ];
  }

  /**
   * Build ngx-charts line-series from NPS trend data for the Satisfaction Trends chart.
   */
  toNpsTrendLineChartData(
    trends: NpsTrendPoint[]
  ): { name: string; series: { name: string; value: number }[] }[] {
    if (!trends || !trends.length) return [];
    return [
      {
        name: 'NPS',
        series: trends.map((t) => ({ name: t.period, value: t.npsScore ?? 0 })),
      },
      {
        name: 'Promoters %',
        series: trends.map((t) => {
          const total = t.totalResponses || 1;
          return { name: t.period, value: parseFloat(((t.promoterCount / total) * 100).toFixed(1)) };
        }),
      },
      {
        name: 'Detractors %',
        series: trends.map((t) => {
          const total = t.totalResponses || 1;
          return { name: t.period, value: parseFloat(((t.detractorCount / total) * 100).toFixed(1)) };
        }),
      },
    ];
  }
}
