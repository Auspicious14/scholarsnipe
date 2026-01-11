import { Injectable } from '@nestjs/common';
import { CanonicalOpportunityEntity } from '../opportunities/canonical-opportunity.entity';
import { EligibilityProfile } from '../../entities/eligibility-profile.entity';

@Injectable()
export class ScoringService {
  calculateScore(
    profile: EligibilityProfile,
    opportunity: CanonicalOpportunityEntity,
  ) {
    let disciplineScore = 0;
    // Hard check done before, so this is degree of match.
    // If explicit match, 100. If group match, 80.
    // For now, assume 100 if we got past hard filters.
    disciplineScore = 1.0;

    // Urgency
    const daysUntilDeadline =
      (opportunity.deadline.getTime() - Date.now()) / (1000 * 3600 * 24);
    let urgencyScore = 0;
    if (daysUntilDeadline < 7 && daysUntilDeadline > 0) urgencyScore = 1.0;
    else if (daysUntilDeadline < 30) urgencyScore = 0.6;
    else urgencyScore = 0.3;

    // Reward
    let rewardScore = 0;
    if (opportunity.amount_value) {
      if (opportunity.amount_value > 10000) rewardScore = 1.0;
      else if (opportunity.amount_value > 5000) rewardScore = 0.7;
      else rewardScore = 0.4;
    }

    // Weighted Total
    // 50% Discipline (Conceptually hard filter, but here reinforces relevance)
    // 30% Reward
    // 20% Urgency

    // Adjust weights as needed.
    // For this refactor, let's say:
    // Discipline: 40, Reward: 40, Urgency: 20
    const overall = disciplineScore * 40 + rewardScore * 40 + urgencyScore * 20;

    return {
      total: overall,
      breakdown: {
        discipline: disciplineScore,
        urgency: urgencyScore,
        reward: rewardScore,
      },
    };
  }
}
