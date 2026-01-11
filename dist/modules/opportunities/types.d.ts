export type DisciplineGroup = 'ENGINEERING' | 'BIO_SCIENCES' | 'HEALTH' | 'CS_IT' | 'ARTS' | 'BUSINESS' | 'SOCIAL_SCIENCES' | 'PHYSICAL_SCIENCES' | 'EDUCATION' | 'LAW_LEGAL' | 'ENVIRONMENTAL' | 'ANY';
export declare const DISCIPLINE_MAP: Record<DisciplineGroup, {
    majors: string[];
    keywords: string[];
}>;
export type EducationLevel = 'UG' | 'PG' | 'PHD';
export declare const EDUCATION_LEVEL_MAP: Record<string, EducationLevel>;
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
    confidenceScore: number;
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
    isBeastMode?: boolean;
};
