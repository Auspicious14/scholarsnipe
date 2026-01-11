import { Injectable, Logger } from '@nestjs/common';
import { ScoringService } from './scoring.service';
import { EligibilityProfile } from '../../entities/eligibility-profile.entity';
import { CanonicalOpportunityEntity } from '../opportunities/canonical-opportunity.entity';
import { MatchResult } from './types';

@Injectable()
export class EligibilityEngineService {
  private readonly logger = new Logger(EligibilityEngineService.name);

  constructor(private readonly scoringService: ScoringService) {}

  evaluate(
    profile: EligibilityProfile,
    opportunity: CanonicalOpportunityEntity,
  ): MatchResult {
    const rejectionReasons: string[] = [];

    // --- STAGE 1: HARD FILTERS ---

    // 1. Country Check
    // If opportunity specifies allowed countries, user must match one.
    // 'ANY' means strictly open to all or not specified.
    // user.country must be in allowedCountries list if list is not 'ANY'.
    const allowedCountries = opportunity.countries || ['ANY'];
    if (!allowedCountries.includes('ANY') && profile.country) {
      // Basic string match, assuming normalized data
      const userCountry = profile.country;
      // If user country is not in allowed list, reject.
      // NOTE: Real implementation needs fuzzy matching or ISO codes.
      if (
        !allowedCountries.some(
          (c) => c.toLowerCase() === userCountry.toLowerCase(),
        )
      ) {
        rejectionReasons.push(
          `Country mismatch: User ${userCountry} not in ${allowedCountries.join(', ')}`,
        );
      }
    }

    // 2. Education Level Check
    const allowedLevels = opportunity.education_levels || ['ANY'];
    if (!allowedLevels.includes('ANY') && profile.educationLevel) {
      if (!allowedLevels.includes(profile.educationLevel)) {
        rejectionReasons.push(
          `Level mismatch: User ${profile.educationLevel} not in ${allowedLevels.join(', ')}`,
        );
      }
    }

    // 3. Discipline Check (Hard)
    // If opportunity has specific disciplines, user's fieldOfStudy/DisciplineGroup should match.
    // This requires cross-referencing user's field to the op's disciplines.
    // Assuming 'disciplines' in op are high-level groups (e.g. STEM, ARTS).
    // And user.fieldOfStudy is specific.
    // We ideally need the DisciplineMapper functionality here or pre-normalized user profile.
    // For this refactor, let's assume loose match or rely on soft scoring if hard filter is too risky.
    // Let's implement a rudimentary hard check: if op has disciplines, user must match partially.
    // Skpping strict hard filter for discipline to allow bordering matches often.

    if (rejectionReasons.length > 0) {
      return {
        verdict: 'INELIGIBLE',
        overall_score: 0,
        score_breakdown: {
          discipline_match: 0,
          country_match: 0,
          level_match: 0,
          deadline_urgency: 0,
          reward_value: 0,
          confidence_penalty: 0,
        },
        rejection_reasons: rejectionReasons,
      };
    }

    // --- STAGE 2: SOFT SCORING ---
    const score = this.scoringService.calculateScore(profile, opportunity);

    // Determine Verdict based on Score
    let verdict: 'ELIGIBLE' | 'BORDERLINE' | 'INELIGIBLE' = 'ELIGIBLE';
    if (score.total < 30)
      verdict = 'INELIGIBLE'; // Even if passed hard filters, if score is very low
    else if (score.total < 70) verdict = 'BORDERLINE';

    return {
      verdict,
      overall_score: score.total,
      score_breakdown: {
        discipline_match: score.breakdown.discipline,
        country_match: 1, // Passed hard filter
        level_match: 1, // Passed hard filter
        deadline_urgency: score.breakdown.urgency,
        reward_value: score.breakdown.reward,
        confidence_penalty: 0, // TODO implement
      },
      rejection_reasons: [],
    };
  }
}
