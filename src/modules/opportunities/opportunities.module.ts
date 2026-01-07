import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Opportunity } from '../../entities/opportunity.entity';
import { User } from '../../entities/user.entity';
import { Score } from '../../entities/score.entity';
import { OpportunitiesController } from './opportunities.controller';
import { CrawlerModule } from '../crawler/crawler.module';
import { NormalizationService } from './normalization.service';
import { EligibilityEngineService } from './eligibility-engine.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Opportunity, User, Score]),
    CrawlerModule,
  ],
  controllers: [OpportunitiesController],
  providers: [NormalizationService, EligibilityEngineService],
  exports: [NormalizationService, EligibilityEngineService],
})
export class OpportunitiesModule {}
