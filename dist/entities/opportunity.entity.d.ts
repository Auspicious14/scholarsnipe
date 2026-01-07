import { Score } from './score.entity';
export type DisciplineGroup = 'ENGINEERING' | 'BIO_SCIENCES' | 'HEALTH' | 'CS_IT' | 'ARTS' | 'ANY';
export type EducationLevel = 'UG' | 'PG' | 'PHD';
export declare class Opportunity {
    id: string;
    title: string;
    description: string;
    requirements: string;
    source: string;
    sourceUrl: string;
    allowedCountries: string[];
    excludedCountries: string[];
    allowedMajors: string[];
    excludedMajors: string[];
    allowedLevels: string[];
    disciplineGroup: DisciplineGroup;
    deadline: Date;
    rewardValueUSD: number;
    confidenceScore: number;
    status: string;
    scores: Score[];
}
