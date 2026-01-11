import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CanonicalOpportunityEntity } from './canonical-opportunity.entity';
import { OpportunitiesController } from './opportunities.controller';
import { IngestionModule } from '../ingestion/ingestion.module';
import { EligibilityModule } from '../eligibility/eligibility.module';
import { Opportunity } from '../../entities/opportunity.entity';
import { UserEntity } from '../users/user.entity';
import { Score } from '../../entities/score.entity';
import { User } from '../../entities/user.entity';
import { EligibilityProfile } from '../../entities/eligibility-profile.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CanonicalOpportunityEntity,
      EligibilityProfile,

      // Supporting legacy entities referenced in controller for now,
      // ideally refactor controller to use new entities
      Opportunity,
      UserEntity,
      Score,
      User,
    ]),
    IngestionModule,
    EligibilityModule,
  ],
  controllers: [OpportunitiesController],
  exports: [TypeOrmModule],
})
export class OpportunitiesModule {}
