import { Injectable, Logger } from '@nestjs/common';
import { User } from '../../entities/user.entity';
import { Opportunity } from '../../entities/opportunity.entity';
import { MatchResult } from './types';

@Injectable()
export class EligibilityEngineService {
  private readonly logger = new Logger(EligibilityEngineService.name);

  evaluate(user: User, opp: Opportunity): MatchResult {
    const rejectionReasons: string[] = [];

    // --- STAGE 1: HARD FILTERS (Binary Rejection) ---

    // 1. Country Filter
    const isGlobal = opp.allowedCountries.includes('ANY');
    const isUserCountryAllowed = opp.allowedCountries.includes(user.country);
    const isUserCountryExcluded = opp.excludedCountries?.includes(user.country);

    if (!isGlobal && !isUserCountryAllowed) {
      rejectionReasons.push(
        `Country '${user.country}' is not in the allowed list.`,
      );
    }
    if (isUserCountryExcluded) {
      rejectionReasons.push(
        `Country '${user.country}' is explicitly excluded.`,
      );
    }

    // 2. Education Level Filter
    const levelMap: Record<string, string> = {
      Undergrad: 'UG',
      Graduate: 'PG',
      PhD: 'PHD',
    };
    const userLevel = levelMap[user.educationLevel] || user.educationLevel;
    const isLevelMatch =
      opp.allowedLevels.includes('ANY') ||
      opp.allowedLevels.includes(userLevel);

    if (!isLevelMatch) {
      rejectionReasons.push(
        `Education level '${user.educationLevel}' mismatch.`,
      );
    }

    // 3. Major Exclusion
    if (opp.excludedMajors?.includes(user.fieldOfStudy)) {
      rejectionReasons.push(
        `Major '${user.fieldOfStudy}' is explicitly excluded.`,
      );
    }

    // If any hard filter failed, return INELIGIBLE
    if (rejectionReasons.length > 0) {
      return {
        eligibilityVerdict: 'INELIGIBLE',
        eligibilityScore: 0,
        urgencyScore: 0,
        rewardScore: 0,
        finalScore: 0,
        rejectionReasons,
      };
    }

    // --- STAGE 2: SOFT MATCHING (Scored & Explainable) ---

    // 1. Eligibility Score (0-100)
    let eligibilityScore = 0;

    // Major match
    const isExactMajorMatch = opp.allowedMajors.includes(user.fieldOfStudy);
    if (isExactMajorMatch) {
      eligibilityScore += 60;
    } else if (opp.allowedMajors.includes('ANY')) {
      eligibilityScore += 30;
    }

    // Discipline match
    const disciplineMap: Record<string, string> = {
      'Computer Science': 'CS_IT',
      Engineering: 'ENGINEERING',
      Biology: 'BIO_SCIENCES',
      Nursing: 'HEALTH',
      Art: 'ARTS',
    };
    const userDiscipline = disciplineMap[user.fieldOfStudy] || 'ANY';
    if (opp.disciplineGroup === userDiscipline && userDiscipline !== 'ANY') {
      eligibilityScore += 40;
    } else if (opp.disciplineGroup === 'ANY') {
      eligibilityScore += 10;
    }

    eligibilityScore = Math.min(100, eligibilityScore);

    // 2. Urgency Score (0-100)
    const now = new Date();
    const deadline = new Date(opp.deadline);
    const diffTime = deadline.getTime() - now.getTime();
    const diffDays = diffTime / (1000 * 3600 * 24);

    let urgencyScore = 0;
    if (diffDays <= 0) urgencyScore = 0;
    else if (diffDays <= 2) urgencyScore = 100;
    else if (diffDays <= 7) urgencyScore = 80;
    else if (diffDays <= 14) urgencyScore = 60;
    else if (diffDays <= 30) urgencyScore = 40;
    else urgencyScore = 20;

    // 3. Reward Score (0-100)
    let rewardScore = 0;
    if (opp.rewardValueUSD) {
      // Logarithmic scale: $100 -> 20, $1000 -> 60, $10000 -> 100
      rewardScore = Math.min(100, (Math.log10(opp.rewardValueUSD) / 5) * 100);
    }

    // FINAL WEIGHTED CALCULATION
    // Weights: Eligibility: 50%, Urgency: 30%, Reward: 20%
    let finalScore =
      eligibilityScore * 0.5 + urgencyScore * 0.3 + rewardScore * 0.2;

    // Adjust verdict
    let eligibilityVerdict: 'ELIGIBLE' | 'BORDERLINE' | 'INELIGIBLE' =
      'ELIGIBLE';
    if (eligibilityScore < 40) {
      eligibilityVerdict = 'BORDERLINE';
      rejectionReasons.push(
        'Indirect match (related field or general category).',
      );
    }

    // Penalize confidence
    finalScore = finalScore * opp.confidenceScore;

    // Determine if this is a "Beast Mode" opportunity
    // Critical matches: high score + high urgency
    const isBeastMode = finalScore > 90 && urgencyScore > 80;

    return {
      eligibilityVerdict,
      eligibilityScore: Math.round(eligibilityScore),
      urgencyScore: Math.round(urgencyScore),
      rewardScore: Math.round(rewardScore),
      finalScore: Math.round(finalScore),
      rejectionReasons:
        rejectionReasons.length > 0 ? rejectionReasons : undefined,
      isBeastMode,
    };
  }
}
