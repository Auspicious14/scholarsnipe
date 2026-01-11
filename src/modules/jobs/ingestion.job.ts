import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ScraperService } from '../ingestion/scraper.service';

@Injectable()
export class IngestionJob {
  private readonly logger = new Logger(IngestionJob.name);

  constructor(private readonly scraperService: ScraperService) {}

  @Cron(CronExpression.EVERY_HOUR)
  async handleCron() {
    this.logger.debug('Running scheduled ingestion...');
    await this.scraperService.scrape('Computer Science');
    await this.scraperService.scrape('Engineering');
  }
}
