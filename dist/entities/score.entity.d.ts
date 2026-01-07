import { User } from './user.entity';
import { Opportunity } from './opportunity.entity';
export declare class Score {
    id: string;
    user: User;
    opportunity: Opportunity;
    eligibilityScore: number;
    urgencyScore: number;
    rewardScore: number;
    totalScore: number;
    isBeastModeMatch: boolean;
    calculatedAt: Date;
}
