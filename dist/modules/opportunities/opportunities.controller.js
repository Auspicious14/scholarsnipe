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
const user_entity_1 = require("../../entities/user.entity");
const score_entity_1 = require("../../entities/score.entity");
const crawler_service_1 = require("../crawler/crawler.service");
const eligibility_engine_service_1 = require("./eligibility-engine.service");
let OpportunitiesController = OpportunitiesController_1 = class OpportunitiesController {
    oppRepo;
    userRepo;
    scoreRepo;
    crawlerService;
    eligibilityEngine;
    logger = new common_1.Logger(OpportunitiesController_1.name);
    constructor(oppRepo, userRepo, scoreRepo, crawlerService, eligibilityEngine) {
        this.oppRepo = oppRepo;
        this.userRepo = userRepo;
        this.scoreRepo = scoreRepo;
        this.crawlerService = crawlerService;
        this.eligibilityEngine = eligibilityEngine;
    }
    async triggerScrape(fieldOfStudy) {
        this.crawlerService.scrape(fieldOfStudy || 'Computer Science');
        return {
            message: `Scrape sequence initiated for ${fieldOfStudy || 'Computer Science'}.`,
        };
    }
    async purge() {
        await this.scoreRepo.clear();
        await this.oppRepo.clear();
        return { message: 'Intelligence database purged.' };
    }
    async findAll() {
        return this.oppRepo.find();
    }
    async getFeed(userId) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user)
            return { error: 'User not found' };
        const opportunities = await this.oppRepo.find({
            where: { status: 'active' },
        });
        const feed = opportunities
            .map((opp) => {
            const match = this.eligibilityEngine.evaluate(user, opp);
            if (match.eligibilityVerdict === 'INELIGIBLE')
                return null;
            return {
                opportunity: opp,
                match: {
                    eligibilityVerdict: match.eligibilityVerdict,
                    finalScore: match.finalScore,
                    reasons: match.rejectionReasons || [],
                    eligibilityScore: match.eligibilityScore,
                    urgencyScore: match.urgencyScore,
                    rewardScore: match.rewardScore,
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
    (0, common_1.Get)('feed/:userId'),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OpportunitiesController.prototype, "getFeed", null);
exports.OpportunitiesController = OpportunitiesController = OpportunitiesController_1 = __decorate([
    (0, common_1.Controller)('opportunities'),
    __param(0, (0, typeorm_1.InjectRepository)(opportunity_entity_1.Opportunity)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(score_entity_1.Score)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        crawler_service_1.CrawlerService,
        eligibility_engine_service_1.EligibilityEngineService])
], OpportunitiesController);
//# sourceMappingURL=opportunities.controller.js.map