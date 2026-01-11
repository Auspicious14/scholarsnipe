import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RawOpportunityEntity } from './raw-opportunity.entity';
import { ScraperService } from './scraper.service';
// Services will be added later

@Module({
  imports: [TypeOrmModule.forFeature([RawOpportunityEntity])],
  providers: [ScraperService],
  exports: [TypeOrmModule, ScraperService],
})
export class IngestionModule {}
