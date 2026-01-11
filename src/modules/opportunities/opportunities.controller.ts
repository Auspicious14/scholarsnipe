import { Controller, Get, Post, Body, Param, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Opportunity } from '../../entities/opportunity.entity';
import { EligibilityProfile } from '../../entities/eligibility-profile.entity';
import { ScraperService } from '../ingestion/scraper.service';
import { EligibilityEngineService } from '../eligibility/eligibility-engine.service';
import { DISCIPLINE_MAP, EDUCATION_LEVEL_MAP } from './types';
import { MatchResult } from '../eligibility/types';

@Controller('opportunities')
export class OpportunitiesController {
  private readonly logger = new Logger(OpportunitiesController.name);

  constructor(
    @InjectRepository(Opportunity)
    private oppRepo: Repository<Opportunity>,
    @InjectRepository(EligibilityProfile)
    private profileRepo: Repository<EligibilityProfile>,
    private scraperService: ScraperService,
    private eligibilityEngine: EligibilityEngineService,
  ) {}

  @Get('metadata')
  getMetadata() {
    return {
      disciplines: DISCIPLINE_MAP,
      educationLevels: EDUCATION_LEVEL_MAP,
    };
  }

  @Post('scrape')
  async triggerScrape(@Body('fieldOfStudy') fieldOfStudy: string) {
    this.scraperService.scrape(fieldOfStudy || 'Computer Science');
    return {
      message: `Scrape sequence initiated for ${fieldOfStudy || 'Computer Science'}.`,
    };
  }

  @Post('purge')
  async purge() {
    await this.oppRepo.clear();
    return { message: 'Intelligence database purged.' };
  }

  @Get()
  async findAll() {
    return this.oppRepo.find();
  }

  @Get('feed/:profileId')
  async getFeed(@Param('profileId') profileId: string) {
    const profile = await this.profileRepo.findOne({
      where: { id: profileId },
    });
    if (!profile) return { error: 'Profile not found' };

    const opportunities = await this.oppRepo.find({
      where: { status: 'active' },
    });

    const feed = opportunities
      .map((opp) => {
        // Cast opportunity to any if needed, or ensure Compatibility
        const match = this.eligibilityEngine.evaluate(profile, opp as any);
        if (match.verdict === 'INELIGIBLE') return null;

        return {
          opportunity: opp,
          match: {
            eligibilityVerdict: match.verdict,
            finalScore: match.overall_score,
            rejectionReasons: match.rejection_reasons || [],
            scoreBreakdown: match.score_breakdown,
            isBeastMode: match.isBeastMode,
          },
        };
      })
      .filter((item) => item !== null)
      .sort((a, b) => b.match.finalScore - a.match.finalScore);

    return feed;
  }
}
