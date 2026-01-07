import { Repository } from 'typeorm';
import { Opportunity } from '../../entities/opportunity.entity';
import { User } from '../../entities/user.entity';
import { Score } from '../../entities/score.entity';
import { CrawlerService } from '../crawler/crawler.service';
import { EligibilityEngineService } from './eligibility-engine.service';
export declare class OpportunitiesController {
    private oppRepo;
    private userRepo;
    private scoreRepo;
    private crawlerService;
    private eligibilityEngine;
    private readonly logger;
    constructor(oppRepo: Repository<Opportunity>, userRepo: Repository<User>, scoreRepo: Repository<Score>, crawlerService: CrawlerService, eligibilityEngine: EligibilityEngineService);
    triggerScrape(fieldOfStudy: string): Promise<{
        message: string;
    }>;
    purge(): Promise<{
        message: string;
    }>;
    findAll(): Promise<Opportunity[]>;
    getFeed(userId: string): Promise<{
        opportunity: Opportunity;
        match: {
            eligibilityVerdict: "ELIGIBLE" | "BORDERLINE";
            finalScore: number;
            reasons: string[];
            eligibilityScore: number;
            urgencyScore: number;
            rewardScore: number;
            isBeastMode: boolean | undefined;
        };
    }[] | {
        error: string;
    }>;
}
