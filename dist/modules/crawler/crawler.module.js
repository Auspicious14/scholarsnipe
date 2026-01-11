"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CrawlerModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const opportunity_entity_1 = require("../../entities/opportunity.entity");
const user_entity_1 = require("../../entities/user.entity");
const crawler_service_1 = require("./crawler.service");
const intelligence_gateway_1 = require("./intelligence.gateway");
const normalization_service_1 = require("../opportunities/normalization.service");
const eligibility_module_1 = require("../eligibility/eligibility.module");
const eligibility_profile_entity_1 = require("../../entities/eligibility-profile.entity");
let CrawlerModule = class CrawlerModule {
};
exports.CrawlerModule = CrawlerModule;
exports.CrawlerModule = CrawlerModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([opportunity_entity_1.Opportunity, user_entity_1.User, eligibility_profile_entity_1.EligibilityProfile]),
            eligibility_module_1.EligibilityModule,
        ],
        providers: [crawler_service_1.CrawlerService, intelligence_gateway_1.IntelligenceGateway, normalization_service_1.NormalizationService],
        exports: [crawler_service_1.CrawlerService, intelligence_gateway_1.IntelligenceGateway],
    })
], CrawlerModule);
//# sourceMappingURL=crawler.module.js.map