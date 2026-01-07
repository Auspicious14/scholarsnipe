import { Controller, Get, Post, Body, Param, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Opportunity } from '../../entities/opportunity.entity';
import { User } from '../../entities/user.entity';
import { Score } from '../../entities/score.entity';
import { CrawlerService } from '../crawler/crawler.service';
import { EligibilityEngineService } from './eligibility-engine.service';

@Controller('opportunities')
export class OpportunitiesController {
  private readonly logger = new Logger(OpportunitiesController.name);

  constructor(
    @InjectRepository(Opportunity)
    private oppRepo: Repository<Opportunity>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Score)
    private scoreRepo: Repository<Score>,
    private crawlerService: CrawlerService,
    private eligibilityEngine: EligibilityEngineService,
  ) {}

  @Post('scrape')
  async triggerScrape(@Body('fieldOfStudy') fieldOfStudy: string) {
    this.crawlerService.scrape(fieldOfStudy || 'Computer Science');
    return {
      message: `Scrape sequence initiated for ${fieldOfStudy || 'Computer Science'}.`,
    };
  }

  @Post('purge')
  async purge() {
    await this.scoreRepo.clear();
    await this.oppRepo.clear();
    return { message: 'Intelligence database purged.' };
  }

  @Get()
  async findAll() {
    return this.oppRepo.find();
  }

  @Get('feed/:userId')
  async getFeed(@Param('userId') userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) return { error: 'User not found' };

    const opportunities = await this.oppRepo.find({
      where: { status: 'active' },
    });

    const feed = opportunities
      .map((opp) => {
        const match = this.eligibilityEngine.evaluate(user, opp);
        if (match.eligibilityVerdict === 'INELIGIBLE') return null;

        return {
          opportunity: opp,
          match: {
            eligibilityVerdict: match.eligibilityVerdict,
            finalScore: match.finalScore,
            reasons: match.rejectionReasons || [],
            // Including these for the UI to display breakdown
            eligibilityScore: match.eligibilityScore,
            urgencyScore: match.urgencyScore,
            rewardScore: match.rewardScore,
            isBeastMode: match.isBeastMode,
          },
        };
      })
      .filter((item) => item !== null)
      .sort((a, b) => b.match.finalScore - a.match.finalScore);

    return feed;
  }
}
