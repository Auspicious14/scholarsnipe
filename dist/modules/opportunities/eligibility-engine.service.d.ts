import { User } from '../../entities/user.entity';
import { Opportunity } from '../../entities/opportunity.entity';
import { MatchResult } from './types';
export declare class EligibilityEngineService {
    private readonly logger;
    evaluate(user: User, opp: Opportunity): MatchResult;
}
