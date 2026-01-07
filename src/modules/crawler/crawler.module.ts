import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Opportunity } from '../../entities/opportunity.entity';
import { User } from '../../entities/user.entity';
import { CrawlerService } from './crawler.service';
import { IntelligenceGateway } from './intelligence.gateway';
import { NormalizationService } from '../opportunities/normalization.service';
import { EligibilityEngineService } from '../opportunities/eligibility-engine.service';

@Module({
  imports: [TypeOrmModule.forFeature([Opportunity, User])],
  providers: [
    CrawlerService,
    IntelligenceGateway,
    NormalizationService,
    EligibilityEngineService,
  ],
  exports: [CrawlerService, IntelligenceGateway],
})
export class CrawlerModule {}
