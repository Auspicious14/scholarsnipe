import { Repository } from 'typeorm';
import { Opportunity } from '../../entities/opportunity.entity';
import { User } from '../../entities/user.entity';
import { IntelligenceGateway } from './intelligence.gateway';
import { NormalizationService } from '../opportunities/normalization.service';
import { EligibilityEngineService } from '../eligibility/eligibility-engine.service';
import { EligibilityProfile } from '../../entities/eligibility-profile.entity';
export declare class CrawlerService {
    private oppRepo;
    private userRepo;
    private profileRepo;
    private gateway;
    private normalizationService;
    private eligibilityEngine;
    private readonly logger;
    constructor(oppRepo: Repository<Opportunity>, userRepo: Repository<User>, profileRepo: Repository<EligibilityProfile>, gateway: IntelligenceGateway, normalizationService: NormalizationService, eligibilityEngine: EligibilityEngineService);
    handleCron(): Promise<void>;
    scrape(fieldOfStudy?: string): Promise<void>;
    private infiltratePrimary;
    private infiltrateSecondary;
    private saveAndNotify;
    private notifyUsers;
    private parseDeadline;
    private failsafeSeed;
}
