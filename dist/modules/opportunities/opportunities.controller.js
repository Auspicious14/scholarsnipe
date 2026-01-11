"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var OpportunitiesController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpportunitiesController = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const opportunity_entity_1 = require("../../entities/opportunity.entity");
const eligibility_profile_entity_1 = require("../../entities/eligibility-profile.entity");
const scraper_service_1 = require("../ingestion/scraper.service");
const eligibility_engine_service_1 = require("../eligibility/eligibility-engine.service");
const types_1 = require("./types");
let OpportunitiesController = OpportunitiesController_1 = class OpportunitiesController {
    oppRepo;
    profileRepo;
    scraperService;
    eligibilityEngine;
    logger = new common_1.Logger(OpportunitiesController_1.name);
    constructor(oppRepo, profileRepo, scraperService, eligibilityEngine) {
        this.oppRepo = oppRepo;
        this.profileRepo = profileRepo;
        this.scraperService = scraperService;
        this.eligibilityEngine = eligibilityEngine;
    }
    getMetadata() {
        return {
            disciplines: types_1.DISCIPLINE_MAP,
            educationLevels: types_1.EDUCATION_LEVEL_MAP,
        };
    }
    async triggerScrape(fieldOfStudy) {
        this.scraperService.scrape(fieldOfStudy || 'Computer Science');
        return {
            message: `Scrape sequence initiated for ${fieldOfStudy || 'Computer Science'}.`,
        };
    }
    async purge() {
        await this.oppRepo.clear();
        return { message: 'Intelligence database purged.' };
    }
    async findAll() {
        return this.oppRepo.find();
    }
    async getFeed(profileId) {
        const profile = await this.profileRepo.findOne({
            where: { id: profileId },
        });
        if (!profile)
            return { error: 'Profile not found' };
        const opportunities = await this.oppRepo.find({
            where: { status: 'active' },
        });
        const feed = opportunities
            .map((opp) => {
            const match = this.eligibilityEngine.evaluate(profile, opp);
            if (match.verdict === 'INELIGIBLE')
                return null;
            return {
                opportunity: opp,
                match: {
                    eligibilityVerdict: match.verdict,
                    finalScore: match.overall_score,
                    rejectionReasons: match.rejection_reasons || [],
                    scoreBreakdown: match.score_breakdown,
                    isBeastMode: match.isBeastMode,
                },
            };
        })
            .filter((item) => item !== null)
            .sort((a, b) => b.match.finalScore - a.match.finalScore);
        return feed;
    }
};
exports.OpportunitiesController = OpportunitiesController;
__decorate([
    (0, common_1.Get)('metadata'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OpportunitiesController.prototype, "getMetadata", null);
__decorate([
    (0, common_1.Post)('scrape'),
    __param(0, (0, common_1.Body)('fieldOfStudy')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OpportunitiesController.prototype, "triggerScrape", null);
__decorate([
    (0, common_1.Post)('purge'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], OpportunitiesController.prototype, "purge", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], OpportunitiesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('feed/:profileId'),
    __param(0, (0, common_1.Param)('profileId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OpportunitiesController.prototype, "getFeed", null);
exports.OpportunitiesController = OpportunitiesController = OpportunitiesController_1 = __decorate([
    (0, common_1.Controller)('opportunities'),
    __param(0, (0, typeorm_1.InjectRepository)(opportunity_entity_1.Opportunity)),
    __param(1, (0, typeorm_1.InjectRepository)(eligibility_profile_entity_1.EligibilityProfile)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        scraper_service_1.ScraperService,
        eligibility_engine_service_1.EligibilityEngineService])
], OpportunitiesController);
//# sourceMappingURL=opportunities.controller.js.map