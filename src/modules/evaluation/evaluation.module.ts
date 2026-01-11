import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserOpportunityEvaluationEntity } from './user-opportunity-evaluation.entity';
// Services will be added later

@Module({
  imports: [TypeOrmModule.forFeature([UserOpportunityEvaluationEntity])],
  exports: [TypeOrmModule],
})
export class EvaluationModule {}
