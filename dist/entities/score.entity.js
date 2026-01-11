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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Score = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const opportunity_entity_1 = require("./opportunity.entity");
let Score = class Score {
    id;
    user;
    opportunity;
    eligibilityScore;
    urgencyScore;
    rewardScore;
    totalScore;
    isBeastModeMatch;
    calculatedAt;
};
exports.Score = Score;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Score.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.scores),
    __metadata("design:type", user_entity_1.User)
], Score.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => opportunity_entity_1.Opportunity, (opp) => opp.scores),
    __metadata("design:type", opportunity_entity_1.Opportunity)
], Score.prototype, "opportunity", void 0);
__decorate([
    (0, typeorm_1.Column)('float'),
    __metadata("design:type", Number)
], Score.prototype, "eligibilityScore", void 0);
__decorate([
    (0, typeorm_1.Column)('float'),
    __metadata("design:type", Number)
], Score.prototype, "urgencyScore", void 0);
__decorate([
    (0, typeorm_1.Column)('float'),
    __metadata("design:type", Number)
], Score.prototype, "rewardScore", void 0);
__decorate([
    (0, typeorm_1.Column)('float'),
    __metadata("design:type", Number)
], Score.prototype, "totalScore", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], Score.prototype, "isBeastModeMatch", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }),
    __metadata("design:type", Date)
], Score.prototype, "calculatedAt", void 0);
exports.Score = Score = __decorate([
    (0, typeorm_1.Entity)(),
    (0, typeorm_1.Index)(['user', 'opportunity'], { unique: true })
], Score);
//# sourceMappingURL=score.entity.js.map