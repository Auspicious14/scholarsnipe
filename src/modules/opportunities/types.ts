export type DisciplineGroup =
  | 'ENGINEERING'
  | 'BIO_SCIENCES'
  | 'HEALTH'
  | 'CS_IT'
  | 'ARTS'
  | 'BUSINESS'
  | 'SOCIAL_SCIENCES'
  | 'PHYSICAL_SCIENCES'
  | 'EDUCATION'
  | 'LAW_LEGAL'
  | 'ENVIRONMENTAL'
  | 'ANY';

export const DISCIPLINE_MAP: Record<
  DisciplineGroup,
  { majors: string[]; keywords: string[] }
> = {
  CS_IT: {
    majors: [
      'Computer Science',
      'Information Technology',
      'Software Engineering',
    ],
    keywords: ['software', 'computing', 'coding', 'it', 'computer science'],
  },
  ENGINEERING: {
    majors: [
      'Engineering',
      'Mechanical Engineering',
      'Civil Engineering',
      'Electrical Engineering',
    ],
    keywords: ['engineering', 'engineer'],
  },
  BUSINESS: {
    majors: [
      'Business',
      'MBA',
      'Economics',
      'Finance',
      'Accounting',
      'Management',
      'Marketing',
      'Public Relations',
      'Human Resources',
    ],
    keywords: [
      'business',
      'mba',
      'economics',
      'finance',
      'management',
      'marketing',
      'corporate',
      'hr',
      'public relations',
    ],
  },
  BIO_SCIENCES: {
    majors: ['Biology', 'Biochemistry', 'Biological Sciences'],
    keywords: ['biology', 'biological', 'biomedical', 'bioscience'],
  },
  HEALTH: {
    majors: [
      'Nursing',
      'Medicine',
      'Healthcare Administration',
      'Public Health',
    ],
    keywords: ['health', 'nursing', 'medical', 'clinical'],
  },
  ARTS: {
    majors: [
      'Art',
      'Design',
      'Music',
      'Architecture',
      'Fine Arts',
      'History',
      'English',
      'Philosophy',
      'Liberal Arts',
    ],
    keywords: [
      'art',
      'design',
      'music',
      'creative',
      'architect',
      'history',
      'english',
      'philosophy',
      'humanities',
    ],
  },
  SOCIAL_SCIENCES: {
    majors: [
      'Psychology',
      'Sociology',
      'Political Science',
      'Anthropology',
      'Communications',
    ],
    keywords: [
      'psychology',
      'social',
      'sociology',
      'politics',
      'communication',
      'journalism',
    ],
  },
  PHYSICAL_SCIENCES: {
    majors: ['Physics', 'Chemistry', 'Mathematics', 'Statistics', 'Geology'],
    keywords: [
      'physics',
      'chemistry',
      'math',
      'statistic',
      'geology',
      'astronomy',
    ],
  },
  EDUCATION: {
    majors: [
      'Education',
      'Teaching',
      'Special Education',
      'Early Childhood Education',
    ],
    keywords: ['education', 'teaching', 'teacher', 'pedagogy'],
  },
  LAW_LEGAL: {
    majors: ['Law', 'Criminal Justice', 'Legal Studies', 'Pre-Law'],
    keywords: ['law', 'legal', 'criminal justice', 'attorney', 'paralegal'],
  },
  ENVIRONMENTAL: {
    majors: [
      'Environmental Science',
      'Sustainability',
      'Marine Biology',
      'Ecology',
    ],
    keywords: [
      'environment',
      'sustainability',
      'ecology',
      'climate',
      'marine biology',
    ],
  },
  ANY: {
    majors: [],
    keywords: [],
  },
};

export type EducationLevel = 'UG' | 'PG' | 'PHD';

export const EDUCATION_LEVEL_MAP: Record<string, EducationLevel> = {
  HighSchool: 'UG',
  Undergrad: 'UG',
  Undergraduate: 'UG',
  Masters: 'PG',
  Graduate: 'PG',
  PhD: 'PHD',
  Doctorate: 'PHD',
};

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
