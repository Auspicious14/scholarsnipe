import { Module } from '@nestjs/common';
import { NormalizationService } from './normalization.service';
import { DisciplineMapper } from './discipline-mapper';
import { ConfidenceScorer } from './confidence-scorer';

@Module({
  providers: [NormalizationService, DisciplineMapper, ConfidenceScorer],
  exports: [NormalizationService],
})
export class NormalizationModule {}
