export interface MatchResult {
  verdict: 'ELIGIBLE' | 'BORDERLINE' | 'INELIGIBLE';
  overall_score: number; // 0-100
  score_breakdown: {
    discipline_match: number;
    country_match: number;
    level_match: number;
    deadline_urgency: number;
    reward_value: number;
    confidence_penalty: number;
  };
  rejection_reasons: string[];
  isBeastMode?: boolean;
}
