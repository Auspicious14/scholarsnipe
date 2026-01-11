import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Opportunity } from '../../entities/opportunity.entity';
import { User } from '../../entities/user.entity';
import { CrawlerService } from './crawler.service';
import { IntelligenceGateway } from './intelligence.gateway';
import { NormalizationService } from '../opportunities/normalization.service';
import { EligibilityModule } from '../eligibility/eligibility.module';
import { EligibilityProfile } from '../../entities/eligibility-profile.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Opportunity, User, EligibilityProfile]),
    EligibilityModule,
  ],
  providers: [CrawlerService, IntelligenceGateway, NormalizationService],
  exports: [CrawlerService, IntelligenceGateway],
})
export class CrawlerModule {}
