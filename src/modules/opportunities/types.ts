export type DisciplineGroup =
  | 'ENGINEERING'
  | 'BIO_SCIENCES'
  | 'HEALTH'
  | 'CS_IT'
  | 'ARTS'
  | 'ANY';

export type EducationLevel = 'UG' | 'PG' | 'PHD';

export type CanonicalOpportunity = {
  id: string;
  title: string;
  source: string;
  sourceUrl: string;

  allowedCountries: string[] | 'ANY';
  excludedCountries?: string[];

  allowedMajors: string[] | 'ANY';
  excludedMajors?: string[];

  allowedLevels: EducationLevel[] | 'ANY';

  disciplineGroup: DisciplineGroup;

  deadline: Date;
  rewardValueUSD?: number;

  confidenceScore: number; // reliability of scraped data (0–1)
  requirements: string;
  description: string;
};

export type MatchResult = {
  eligibilityVerdict: 'ELIGIBLE' | 'BORDERLINE' | 'INELIGIBLE';
  eligibilityScore: number;
  urgencyScore: number;
  rewardScore: number;
  finalScore: number;
  rejectionReasons?: string[];
  isBeastMode?: boolean; // Backend-controlled flag for critical high-urgency matches
};
