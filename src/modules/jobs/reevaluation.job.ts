import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../users/user.entity';
import { CanonicalOpportunityEntity } from '../opportunities/canonical-opportunity.entity';
import { UserOpportunityEvaluationEntity } from '../evaluation/user-opportunity-evaluation.entity';
import { EligibilityEngineService } from '../eligibility/eligibility-engine.service';

@Injectable()
export class ReevaluationJob {
  private readonly logger = new Logger(ReevaluationJob.name);

  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
    @InjectRepository(CanonicalOpportunityEntity)
    private oppRepo: Repository<CanonicalOpportunityEntity>,
    @InjectRepository(UserOpportunityEvaluationEntity)
    private evalRepo: Repository<UserOpportunityEvaluationEntity>,
    private readonly eligibilityEngine: EligibilityEngineService,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async evaluateAll() {
    this.logger.debug('Running re-evaluation job...');
    const users: any[] = await this.userRepo.find();
    // In production, fetch only recent ops or use cursor
    const opportunities = await this.oppRepo.find({
      take: 100,
      order: { created_at: 'DESC' },
    });

    for (const user of users) {
      for (const opp of opportunities) {
        const result = this.eligibilityEngine.evaluate(user, opp);

        // Save result
        // Check if exists
        const existing = await this.evalRepo.findOne({
          where: { user_id: user.id, canonical_opportunity_id: opp.id },
        });

        if (existing) {
          existing.eligibility_status = result.verdict;
          existing.final_score = result.overall_score;
          existing.rejection_reasons = result.rejection_reasons || [];
          existing.score_breakdown = result.score_breakdown;
          await this.evalRepo.save(existing);
        } else {
          const evaluation = this.evalRepo.create({
            user_id: user.id,
            canonical_opportunity_id: opp.id,
            eligibility_status: result.verdict,
            final_score: result.overall_score,
            rejection_reasons: result.rejection_reasons || [],
            score_breakdown: result.score_breakdown,
            is_seen: false,
          });
          await this.evalRepo.save(evaluation);
        }
      }
    }
  }
}
