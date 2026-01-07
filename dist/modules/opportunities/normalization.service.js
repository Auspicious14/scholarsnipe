"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var NormalizationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NormalizationService = void 0;
const common_1 = require("@nestjs/common");
let NormalizationService = NormalizationService_1 = class NormalizationService {
    logger = new common_1.Logger(NormalizationService_1.name);
    normalize(raw) {
        const title = raw.title || 'Untitled Opportunity';
        const snippet = (raw.snippet || '').toLowerCase();
        const requirements = (raw.requirements || '').toLowerCase();
        const text = (title + ' ' + snippet + ' ' + requirements).toLowerCase();
        const disciplineGroup = this.resolveDisciplineGroup(text, raw.fieldOfStudy);
        const { allowedCountries, excludedCountries } = this.resolveCountries(text);
        const { allowedMajors, excludedMajors } = this.resolveMajors(text, raw.fieldOfStudy);
        const allowedLevels = this.resolveLevels(text);
        const confidenceScore = this.calculateConfidence(raw);
        return {
            title,
            description: raw.description || `Opportunity for ${disciplineGroup} students.`,
            requirements: raw.requirements || 'Visit source for full details.',
            source: raw.source || 'Unknown Source',
            sourceUrl: raw.sourceUrl || raw.url,
            allowedCountries,
            excludedCountries,
            allowedMajors,
            excludedMajors,
            allowedLevels,
            disciplineGroup,
            deadline: raw.deadline || new Date(),
            rewardValueUSD: raw.rewardValue || raw.rewardValueUSD || 0,
            confidenceScore,
            status: 'active',
        };
    }
    resolveDisciplineGroup(text, fieldOfStudy) {
        const field = (fieldOfStudy || '').toLowerCase();
        if (field.includes('computer') ||
            field.includes('it') ||
            text.includes('software') ||
            text.includes('computing'))
            return 'CS_IT';
        if (field.includes('engineering'))
            return 'ENGINEERING';
        if (field.includes('bio') || field.includes('biology'))
            return 'BIO_SCIENCES';
        if (field.includes('health') ||
            field.includes('nursing') ||
            field.includes('medical'))
            return 'HEALTH';
        if (field.includes('art') ||
            field.includes('design') ||
            field.includes('music'))
            return 'ARTS';
        if (text.includes('engineering'))
            return 'ENGINEERING';
        if (text.includes('computer science') || text.includes('coding'))
            return 'CS_IT';
        if (text.includes('biological') || text.includes('biomedical'))
            return 'BIO_SCIENCES';
        return 'ANY';
    }
    resolveCountries(text) {
        if (text.includes('u.s. citizen') ||
            text.includes('us citizen') ||
            text.includes('united states')) {
            return { allowedCountries: ['USA'], excludedCountries: [] };
        }
        if (text.includes('canadian citizen') || text.includes('canada')) {
            return { allowedCountries: ['Canada'], excludedCountries: [] };
        }
        return { allowedCountries: ['ANY'], excludedCountries: [] };
    }
    resolveMajors(text, fieldOfStudy) {
        const allowed = [];
        if (fieldOfStudy && fieldOfStudy !== 'ANY') {
            allowed.push(fieldOfStudy);
        }
        const excluded = [];
        if (text.includes('no engineering') ||
            text.includes('except engineering')) {
            excluded.push('Engineering');
        }
        return {
            allowedMajors: allowed.length > 0 ? allowed : ['ANY'],
            excludedMajors: excluded,
        };
    }
    resolveLevels(text) {
        const levels = [];
        if (text.includes('undergraduate') ||
            text.includes('bachelor') ||
            text.includes('undergrad'))
            levels.push('UG');
        if (text.includes('graduate') || text.includes('master'))
            levels.push('PG');
        if (text.includes('phd') || text.includes('doctoral'))
            levels.push('PHD');
        return levels.length > 0 ? levels : ['UG'];
    }
    calculateConfidence(raw) {
        let score = 0.5;
        if (raw.title)
            score += 0.1;
        if (raw.rewardValue || raw.amountText)
            score += 0.1;
        if (raw.deadline)
            score += 0.1;
        if (raw.url || raw.sourceUrl)
            score += 0.2;
        return Math.min(1.0, score);
    }
};
exports.NormalizationService = NormalizationService;
exports.NormalizationService = NormalizationService = NormalizationService_1 = __decorate([
    (0, common_1.Injectable)()
], NormalizationService);
//# sourceMappingURL=normalization.service.js.map