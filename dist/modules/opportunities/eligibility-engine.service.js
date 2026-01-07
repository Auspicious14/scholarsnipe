"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var EligibilityEngineService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EligibilityEngineService = void 0;
const common_1 = require("@nestjs/common");
let EligibilityEngineService = EligibilityEngineService_1 = class EligibilityEngineService {
    logger = new common_1.Logger(EligibilityEngineService_1.name);
    evaluate(user, opp) {
        const rejectionReasons = [];
        const isGlobal = opp.allowedCountries.includes('ANY');
        const isUserCountryAllowed = opp.allowedCountries.includes(user.country);
        const isUserCountryExcluded = opp.excludedCountries?.includes(user.country);
        if (!isGlobal && !isUserCountryAllowed) {
            rejectionReasons.push(`Country '${user.country}' is not in the allowed list.`);
        }
        if (isUserCountryExcluded) {
            rejectionReasons.push(`Country '${user.country}' is explicitly excluded.`);
        }
        const levelMap = {
            Undergrad: 'UG',
            Graduate: 'PG',
            PhD: 'PHD',
        };
        const userLevel = levelMap[user.educationLevel] || user.educationLevel;
        const isLevelMatch = opp.allowedLevels.includes('ANY') ||
            opp.allowedLevels.includes(userLevel);
        if (!isLevelMatch) {
            rejectionReasons.push(`Education level '${user.educationLevel}' mismatch.`);
        }
        if (opp.excludedMajors?.includes(user.fieldOfStudy)) {
            rejectionReasons.push(`Major '${user.fieldOfStudy}' is explicitly excluded.`);
        }
        if (rejectionReasons.length > 0) {
            return {
                eligibilityVerdict: 'INELIGIBLE',
                eligibilityScore: 0,
                urgencyScore: 0,
                rewardScore: 0,
                finalScore: 0,
                rejectionReasons,
            };
        }
        let eligibilityScore = 0;
        const isExactMajorMatch = opp.allowedMajors.includes(user.fieldOfStudy);
        if (isExactMajorMatch) {
            eligibilityScore += 60;
        }
        else if (opp.allowedMajors.includes('ANY')) {
            eligibilityScore += 30;
        }
        const disciplineMap = {
            'Computer Science': 'CS_IT',
            Engineering: 'ENGINEERING',
            Biology: 'BIO_SCIENCES',
            Nursing: 'HEALTH',
            Art: 'ARTS',
        };
        const userDiscipline = disciplineMap[user.fieldOfStudy] || 'ANY';
        if (opp.disciplineGroup === userDiscipline && userDiscipline !== 'ANY') {
            eligibilityScore += 40;
        }
        else if (opp.disciplineGroup === 'ANY') {
            eligibilityScore += 10;
        }
        eligibilityScore = Math.min(100, eligibilityScore);
        const now = new Date();
        const deadline = new Date(opp.deadline);
        const diffTime = deadline.getTime() - now.getTime();
        const diffDays = diffTime / (1000 * 3600 * 24);
        let urgencyScore = 0;
        if (diffDays <= 0)
            urgencyScore = 0;
        else if (diffDays <= 2)
            urgencyScore = 100;
        else if (diffDays <= 7)
            urgencyScore = 80;
        else if (diffDays <= 14)
            urgencyScore = 60;
        else if (diffDays <= 30)
            urgencyScore = 40;
        else
            urgencyScore = 20;
        let rewardScore = 0;
        if (opp.rewardValueUSD) {
            rewardScore = Math.min(100, (Math.log10(opp.rewardValueUSD) / 5) * 100);
        }
        let finalScore = eligibilityScore * 0.5 + urgencyScore * 0.3 + rewardScore * 0.2;
        let eligibilityVerdict = 'ELIGIBLE';
        if (eligibilityScore < 40) {
            eligibilityVerdict = 'BORDERLINE';
            rejectionReasons.push('Indirect match (related field or general category).');
        }
        finalScore = finalScore * opp.confidenceScore;
        const isBeastMode = finalScore > 90 && urgencyScore > 80;
        return {
            eligibilityVerdict,
            eligibilityScore: Math.round(eligibilityScore),
            urgencyScore: Math.round(urgencyScore),
            rewardScore: Math.round(rewardScore),
            finalScore: Math.round(finalScore),
            rejectionReasons: rejectionReasons.length > 0 ? rejectionReasons : undefined,
            isBeastMode,
        };
    }
};
exports.EligibilityEngineService = EligibilityEngineService;
exports.EligibilityEngineService = EligibilityEngineService = EligibilityEngineService_1 = __decorate([
    (0, common_1.Injectable)()
], EligibilityEngineService);
//# sourceMappingURL=eligibility-engine.service.js.map