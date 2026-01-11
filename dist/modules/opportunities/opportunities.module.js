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
const canonical_opportunity_entity_1 = require("./canonical-opportunity.entity");
const opportunities_controller_1 = require("./opportunities.controller");
const ingestion_module_1 = require("../ingestion/ingestion.module");
const eligibility_module_1 = require("../eligibility/eligibility.module");
const opportunity_entity_1 = require("../../entities/opportunity.entity");
const user_entity_1 = require("../users/user.entity");
const score_entity_1 = require("../../entities/score.entity");
const user_entity_2 = require("../../entities/user.entity");
const eligibility_profile_entity_1 = require("../../entities/eligibility-profile.entity");
let OpportunitiesModule = class OpportunitiesModule {
};
exports.OpportunitiesModule = OpportunitiesModule;
exports.OpportunitiesModule = OpportunitiesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                canonical_opportunity_entity_1.CanonicalOpportunityEntity,
                eligibility_profile_entity_1.EligibilityProfile,
                opportunity_entity_1.Opportunity,
                user_entity_1.UserEntity,
                score_entity_1.Score,
                user_entity_2.User,
            ]),
            ingestion_module_1.IngestionModule,
            eligibility_module_1.EligibilityModule,
        ],
        controllers: [opportunities_controller_1.OpportunitiesController],
        exports: [typeorm_1.TypeOrmModule],
    })
], OpportunitiesModule);
//# sourceMappingURL=opportunities.module.js.map