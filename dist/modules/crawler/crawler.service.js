"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var CrawlerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CrawlerService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const opportunity_entity_1 = require("../../entities/opportunity.entity");
const user_entity_1 = require("../../entities/user.entity");
const puppeteer = __importStar(require("puppeteer"));
const schedule_1 = require("@nestjs/schedule");
const intelligence_gateway_1 = require("./intelligence.gateway");
const normalization_service_1 = require("../opportunities/normalization.service");
const eligibility_engine_service_1 = require("../eligibility/eligibility-engine.service");
const eligibility_profile_entity_1 = require("../../entities/eligibility-profile.entity");
let CrawlerService = CrawlerService_1 = class CrawlerService {
    oppRepo;
    userRepo;
    profileRepo;
    gateway;
    normalizationService;
    eligibilityEngine;
    logger = new common_1.Logger(CrawlerService_1.name);
    constructor(oppRepo, userRepo, profileRepo, gateway, normalizationService, eligibilityEngine) {
        this.oppRepo = oppRepo;
        this.userRepo = userRepo;
        this.profileRepo = profileRepo;
        this.gateway = gateway;
        this.normalizationService = normalizationService;
        this.eligibilityEngine = eligibilityEngine;
    }
    async handleCron() {
        this.logger.debug('Running scheduled tactical scrape...');
        await this.scrape('Computer Science');
    }
    async scrape(fieldOfStudy = 'Computer Science') {
        this.logger.log(`COMMENCING DEEP RECONNAISSANCE FOR [${fieldOfStudy}]...`);
        let browser;
        try {
            browser = await puppeteer.launch({
                headless: true,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-blink-features=AutomationControlled',
                ],
            });
            const page = await browser.newPage();
            await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
            const majorSlugs = {
                'Computer Science': 'computer-science',
                'Information Technology': 'information-technology',
                'Software Engineering': 'computer-science',
                Nursing: 'nursing-nurse-practitioner',
                Medicine: 'medicine',
                Engineering: 'engineering',
                'Mechanical Engineering': 'mechanical-engineering',
                'Civil Engineering': 'civil-engineering',
                'Electrical Engineering': 'electrical-engineering',
                Architecture: 'architecture',
                Business: 'business',
                MBA: 'business-administration',
                Economics: 'economics',
                Finance: 'finance',
                Accounting: 'accounting',
                Management: 'management',
                Art: 'art',
                Design: 'design-visual-communications',
                Music: 'music',
                'Fine Arts': 'fine-arts',
                Biology: 'biology',
                Biochemistry: 'biochemistry',
                'Biological Sciences': 'biological-sciences',
                Mathematics: 'mathematics',
                Statistics: 'statistics',
                Physics: 'physics',
                Chemistry: 'chemistry',
                Geology: 'geology',
                Psychology: 'psychology',
                Sociology: 'sociology',
                'Political Science': 'political-science',
                Anthropology: 'anthropology',
                Communications: 'communications',
                Education: 'education',
                Teaching: 'teaching',
                Law: 'law',
                'Criminal Justice': 'criminal-justice',
                'Legal Studies': 'paralegal-legal-studies',
                'Environmental Science': 'environmental-science',
                Sustainability: 'environmental-science',
                'Marine Biology': 'marine-biology',
                Ecology: 'ecology',
            };
            const slug = majorSlugs[fieldOfStudy] ||
                fieldOfStudy.toLowerCase().replace(/ /g, '-');
            const sources = [
                {
                    name: 'Scholarships.com',
                    url: `https://www.scholarships.com/financial-aid/college-scholarships/scholarship-directory/academic-major/${slug}`,
                    type: 'PRIMARY',
                },
            ];
            for (const source of sources) {
                await this.infiltratePrimary(page, source.url, fieldOfStudy);
            }
            await this.infiltrateSecondary('mock', fieldOfStudy);
        }
        catch (error) {
            this.logger.error(`SCRAPE ORCHESTRATION FAILED: ${error.message}`);
        }
        finally {
            if (browser)
                await browser.close();
            this.gateway.broadcastScrapeComplete();
        }
    }
    async infiltratePrimary(page, targetUrl, fieldOfStudy) {
        this.logger.log(`Infiltrating Primary Source: ${targetUrl}`);
        try {
            const response = await page.goto(targetUrl, {
                waitUntil: 'networkidle2',
                timeout: 45000,
            });
            if (response && response.status() === 404) {
                this.logger.warn(`404 detected for ${targetUrl}. Trying fallback...`);
                return;
            }
            await page.waitForSelector('table', { timeout: 15000 }).catch(() => { });
            await new Promise((r) => setTimeout(r, 2000));
            const scrapedItems = await page.evaluate((currentField) => {
                const rows = Array.from(document.querySelectorAll('table tbody tr, .scholarship-list tr'));
                return rows
                    .map((row) => {
                    const cells = row.querySelectorAll('td');
                    if (cells.length < 3)
                        return null;
                    const titleLink = row.querySelector('a');
                    return {
                        title: titleLink?.textContent?.trim(),
                        url: titleLink?.href,
                        amountText: cells[cells.length - 2]?.textContent?.trim() || 'Varies',
                        deadlineText: cells[cells.length - 1]?.textContent?.trim() || 'Varies',
                        fieldOfStudy: currentField,
                        snippet: row.textContent?.toLowerCase() || '',
                    };
                })
                    .filter((item) => item && item.title && !item.title.toLowerCase().includes('name'));
            }, fieldOfStudy);
            this.logger.log(`ACQUIRED ${scrapedItems.length} TARGETS FROM PRIMARY.`);
            for (let i = 0; i < scrapedItems.length; i++) {
                const item = scrapedItems[i];
                if (!item)
                    continue;
                const normalized = this.normalizationService.normalize({
                    ...item,
                    rewardValue: parseInt(item.amountText.replace(/[^0-9]/g, '')) || 0,
                    deadline: this.parseDeadline(item.deadlineText),
                    source: 'Scholarships.com',
                });
                await this.saveAndNotify(normalized);
                this.gateway.broadcastScrapeProgress(i + 1, scrapedItems.length);
            }
        }
        catch (err) {
            this.logger.error(`Primary infiltration failed: ${err.message}`);
        }
    }
    async infiltrateSecondary(targetUrl, fieldOfStudy) {
        this.logger.log(`Adding secondary mock data for ${fieldOfStudy}...`);
        const mockData = [
            {
                title: `${fieldOfStudy} Global Leaders Award`,
                snippet: `Exclusive secondary source opportunity for ${fieldOfStudy} innovators. Global eligibility.`,
                rewardValue: 12000,
                deadline: new Date(Date.now() + 1000 * 3600 * 24 * 60),
                fieldOfStudy: fieldOfStudy,
                url: 'https://tactical-source.com/global-leaders',
                source: 'Secondary Tactical Intel',
                allowedLevels: ['ANY'],
            },
        ];
        for (const item of mockData) {
            const normalized = this.normalizationService.normalize(item);
            await this.saveAndNotify(normalized);
        }
    }
    async saveAndNotify(normalizedData) {
        const existing = await this.oppRepo.findOne({
            where: { title: normalizedData.title },
        });
        let saved;
        if (!existing) {
            saved = await this.oppRepo.save(normalizedData);
        }
        else {
            Object.assign(existing, normalizedData);
            saved = await this.oppRepo.save(existing);
        }
        await this.notifyUsers(saved);
    }
    async notifyUsers(opportunity) {
        const profiles = await this.profileRepo.find({ relations: ['account'] });
        this.logger.debug(`Notifying ${profiles.length} profiles about: ${opportunity.title}`);
        let notifiedCount = 0;
        for (const profile of profiles) {
            const match = this.eligibilityEngine.evaluate(profile, opportunity);
            const targetRoom = profile.account?.id || profile.id;
            this.logger.debug(`Profile ${profile.id}: ${match.verdict}, Score: ${match.overall_score}`);
            if (match.verdict !== 'INELIGIBLE') {
                this.gateway.emitScoredTarget(targetRoom, {
                    opportunity,
                    match: {
                        eligibilityVerdict: match.verdict,
                        finalScore: match.overall_score,
                        reasons: match.rejection_reasons || [],
                        eligibilityScore: match.score_breakdown.discipline_match,
                        urgencyScore: match.score_breakdown.deadline_urgency,
                        rewardScore: match.score_breakdown.reward_value,
                        isBeastMode: match.isBeastMode,
                    },
                });
                notifiedCount++;
            }
        }
        this.logger.debug(`Notified ${notifiedCount}/${profiles.length} profiles`);
    }
    parseDeadline(dateStr) {
        const cleanStr = dateStr.replace('Due Date:', '').trim();
        const d = new Date(cleanStr);
        return isNaN(d.getTime())
            ? new Date(Date.now() + 1000 * 3600 * 24 * 30)
            : d;
    }
    async failsafeSeed(field) {
        this.logger.log(`Failsafe seeding for ${field}`);
        const rawFailsafe = {
            title: `${field} Excellence Grant`,
            snippet: `Emergency funding for ${field} specialists. GPA 3.0.`,
            rewardValue: 4500,
            deadline: new Date(Date.now() + 1000 * 3600 * 24 * 1.5),
            fieldOfStudy: field,
            url: 'https://example.com/failsafe',
            source: 'Internal Failsafe',
        };
        const normalized = this.normalizationService.normalize(rawFailsafe);
        await this.saveAndNotify(normalized);
    }
};
exports.CrawlerService = CrawlerService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_HOUR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CrawlerService.prototype, "handleCron", null);
exports.CrawlerService = CrawlerService = CrawlerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(opportunity_entity_1.Opportunity)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(eligibility_profile_entity_1.EligibilityProfile)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        intelligence_gateway_1.IntelligenceGateway,
        normalization_service_1.NormalizationService,
        eligibility_engine_service_1.EligibilityEngineService])
], CrawlerService);
//# sourceMappingURL=crawler.service.js.map