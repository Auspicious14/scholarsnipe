import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RawOpportunityEntity } from '../ingestion/raw-opportunity.entity';
import { CanonicalOpportunityEntity } from '../opportunities/canonical-opportunity.entity';
import { NormalizationService } from '../normalization/normalization.service';

@Injectable()
export class NormalizationJob {
  private readonly logger = new Logger(NormalizationJob.name);

  constructor(
    @InjectRepository(RawOpportunityEntity)
    private rawRepo: Repository<RawOpportunityEntity>,
    @InjectRepository(CanonicalOpportunityEntity)
    private canonicalRepo: Repository<CanonicalOpportunityEntity>,
    private readonly normalizationService: NormalizationService,
  ) {}

  @Cron(CronExpression.EVERY_30_MINUTES)
  async processRawData() {
    this.logger.debug('Running normalization job...');
    const unprocessed = await this.rawRepo.find({
      where: { is_processed: false },
      take: 50,
    });

    for (const raw of unprocessed) {
      try {
        const canonicalData = this.normalizationService.normalize(raw.raw_data);

        // Check duplication by URL or SourceID if needed
        // For now, simple insert
        const canonical = this.canonicalRepo.create({
          ...canonicalData,
          source_id: raw.id, // Linking back to raw
        });
        await this.canonicalRepo.save(canonical);

        raw.is_processed = true;
        await this.rawRepo.save(raw);
      } catch (e) {
        this.logger.error(`Normalization failed for ${raw.id}: ${e.message}`);
        raw.processing_error = e.message;
        await this.rawRepo.save(raw);
      }
    }
  }
}
