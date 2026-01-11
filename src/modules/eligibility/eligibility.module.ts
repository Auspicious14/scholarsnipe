import { Module } from '@nestjs/common';
import { EligibilityEngineService } from './eligibility-engine.service';
import { ScoringService } from './scoring.service';

@Module({
  providers: [EligibilityEngineService, ScoringService],
  exports: [EligibilityEngineService],
})
export class EligibilityModule {}
