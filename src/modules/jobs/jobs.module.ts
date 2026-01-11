import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { IngestionJob } from './ingestion.job';
import { NormalizationJob } from './normalization.job';
import { ReevaluationJob } from './reevaluation.job';
import { IngestionModule } from '../ingestion/ingestion.module';
import { NormalizationModule } from '../normalization/normalization.module';
import { OpportunitiesModule } from '../opportunities/opportunities.module';
import { EvaluationModule } from '../evaluation/evaluation.module';
import { UsersModule } from '../users/users.module';
import { EligibilityModule } from '../eligibility/eligibility.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    IngestionModule,
    NormalizationModule,
    OpportunitiesModule,
    EvaluationModule,
    UsersModule,
    EligibilityModule,
  ],
  providers: [IngestionJob, NormalizationJob, ReevaluationJob],
})
export class JobsModule {}
