import { Score } from './score.entity';
export declare class User {
    id: string;
    email: string;
    fullName: string;
    country: string;
    educationLevel: string;
    fieldOfStudy: string;
    gpa: number;
    interests: string[];
    scores: Score[];
}
