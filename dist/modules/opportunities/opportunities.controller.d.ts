import { Repository } from 'typeorm';
import { Opportunity } from '../../entities/opportunity.entity';
import { EligibilityProfile } from '../../entities/eligibility-profile.entity';
import { ScraperService } from '../ingestion/scraper.service';
import { EligibilityEngineService } from '../eligibility/eligibility-engine.service';
export declare class OpportunitiesController {
    private oppRepo;
    private profileRepo;
    private scraperService;
    private eligibilityEngine;
    private readonly logger;
    constructor(oppRepo: Repository<Opportunity>, profileRepo: Repository<EligibilityProfile>, scraperService: ScraperService, eligibilityEngine: EligibilityEngineService);
    getMetadata(): {
        disciplines: Record<import("./types").DisciplineGroup, {
            majors: string[];
            keywords: string[];
        }>;
        educationLevels: Record<string, import("./types").EducationLevel>;
    };
    triggerScrape(fieldOfStudy: string): Promise<{
        message: string;
    }>;
    purge(): Promise<{
        message: string;
    }>;
    findAll(): Promise<Opportunity[]>;
    getFeed(profileId: string): Promise<{
        opportunity: Opportunity;
        match: {
            eligibilityVerdict: "ELIGIBLE" | "BORDERLINE";
            finalScore: number;
            rejectionReasons: string[];
            scoreBreakdown: {
                discipline_match: number;
                country_match: number;
                level_match: number;
                deadline_urgency: number;
                reward_value: number;
                confidence_penalty: number;
            };
            isBeastMode: boolean | undefined;
        };
    }[] | {
        error: string;
    }>;
}
