import { Injectable } from '@nestjs/common';

@Injectable()
export class ConfidenceScorer {
  calculate(raw: any): number {
    let score = 0.5; // Base score

    if (raw.title && raw.title.length > 5) score += 0.1;
    if (raw.rewardValue || raw.amountText) score += 0.1;
    if (raw.deadline) score += 0.1;
    if (raw.url || raw.sourceUrl) score += 0.1;

    // Penalize if description is very short
    if (!raw.description || raw.description.length < 50) score -= 0.1;

    // Cap between 0 and 1
    return Math.max(0, Math.min(1.0, score));
  }
}
