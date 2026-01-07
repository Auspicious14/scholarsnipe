"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpportunitiesModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const opportunity_entity_1 = require("../../entities/opportunity.entity");
const user_entity_1 = require("../../entities/user.entity");
const score_entity_1 = require("../../entities/score.entity");
const opportunities_controller_1 = require("./opportunities.controller");
const crawler_module_1 = require("../crawler/crawler.module");
const normalization_service_1 = require("./normalization.service");
const eligibility_engine_service_1 = require("./eligibility-engine.service");
let OpportunitiesModule = class OpportunitiesModule {
};
exports.OpportunitiesModule = OpportunitiesModule;
exports.OpportunitiesModule = OpportunitiesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([opportunity_entity_1.Opportunity, user_entity_1.User, score_entity_1.Score]),
            crawler_module_1.CrawlerModule,
        ],
        controllers: [opportunities_controller_1.OpportunitiesController],
        providers: [normalization_service_1.NormalizationService, eligibility_engine_service_1.EligibilityEngineService],
        exports: [normalization_service_1.NormalizationService, eligibility_engine_service_1.EligibilityEngineService],
    })
], OpportunitiesModule);
//# sourceMappingURL=opportunities.module.js.map