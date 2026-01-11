import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Opportunity } from '../../entities/opportunity.entity';
import { User } from '../../entities/user.entity';
import * as puppeteer from 'puppeteer';
import { Cron, CronExpression } from '@nestjs/schedule';
import { IntelligenceGateway } from './intelligence.gateway';
import { NormalizationService } from '../opportunities/normalization.service';
import { EligibilityEngineService } from '../eligibility/eligibility-engine.service';
import { EligibilityProfile } from '../../entities/eligibility-profile.entity';

@Injectable()
export class CrawlerService {
  private readonly logger = new Logger(CrawlerService.name);

  constructor(
    @InjectRepository(Opportunity)
    private oppRepo: Repository<Opportunity>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(EligibilityProfile)
    private profileRepo: Repository<EligibilityProfile>,
    private gateway: IntelligenceGateway,
    private normalizationService: NormalizationService,
    private eligibilityEngine: EligibilityEngineService,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async handleCron() {
    this.logger.debug('Running scheduled tactical scrape...');
    await this.scrape('Computer Science');
  }

  async scrape(fieldOfStudy: string = 'Computer Science') {
    this.logger.log(`COMMENCING DEEP RECONNAISSANCE FOR [${fieldOfStudy}]...`);

    let browser;
    try {
      browser = await puppeteer.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-blink-features=AutomationControlled',
        ],
      });
      const page = await browser.newPage();
      await page.setUserAgent(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      );

      const majorSlugs: Record<string, string> = {
        'Computer Science': 'computer-science',
        'Information Technology': 'information-technology',
        'Software Engineering': 'computer-science',
        Nursing: 'nursing-nurse-practitioner',
        Medicine: 'medicine',
        Engineering: 'engineering',
        'Mechanical Engineering': 'mechanical-engineering',
        'Civil Engineering': 'civil-engineering',
        'Electrical Engineering': 'electrical-engineering',
        Architecture: 'architecture',
        Business: 'business',
        MBA: 'business-administration',
        Economics: 'economics',
        Finance: 'finance',
        Accounting: 'accounting',
        Management: 'management',
        Art: 'art',
        Design: 'design-visual-communications',
        Music: 'music',
        'Fine Arts': 'fine-arts',
        Biology: 'biology',
        Biochemistry: 'biochemistry',
        'Biological Sciences': 'biological-sciences',
        Mathematics: 'mathematics',
        Statistics: 'statistics',
        Physics: 'physics',
        Chemistry: 'chemistry',
        Geology: 'geology',
        Psychology: 'psychology',
        Sociology: 'sociology',
        'Political Science': 'political-science',
        Anthropology: 'anthropology',
        Communications: 'communications',
        Education: 'education',
        Teaching: 'teaching',
        Law: 'law',
        'Criminal Justice': 'criminal-justice',
        'Legal Studies': 'paralegal-legal-studies',
        'Environmental Science': 'environmental-science',
        Sustainability: 'environmental-science',
        'Marine Biology': 'marine-biology',
        Ecology: 'ecology',
      };

      const slug =
        majorSlugs[fieldOfStudy] ||
        fieldOfStudy.toLowerCase().replace(/ /g, '-');

      const sources = [
        {
          name: 'Scholarships.com',
          url: `https://www.scholarships.com/financial-aid/college-scholarships/scholarship-directory/academic-major/${slug}`,
          type: 'PRIMARY' as const,
        },
      ];

      for (const source of sources) {
        await this.infiltratePrimary(page, source.url, fieldOfStudy);
      }

      // Add mock secondary source data for demo
      await this.infiltrateSecondary('mock', fieldOfStudy);
    } catch (error) {
      this.logger.error(`SCRAPE ORCHESTRATION FAILED: ${error.message}`);
    } finally {
      if (browser) await browser.close();
      this.gateway.broadcastScrapeComplete();
    }
  }

  private async infiltratePrimary(
    page: puppeteer.Page,
    targetUrl: string,
    fieldOfStudy: string,
  ) {
    this.logger.log(`Infiltrating Primary Source: ${targetUrl}`);
    try {
      const response = await page.goto(targetUrl, {
        waitUntil: 'networkidle2',
        timeout: 45000,
      });

      if (response && response.status() === 404) {
        this.logger.warn(`404 detected for ${targetUrl}. Trying fallback...`);
        return;
      }

      await page.waitForSelector('table', { timeout: 15000 }).catch(() => {});
      await new Promise((r) => setTimeout(r, 2000));

      const scrapedItems = await page.evaluate((currentField) => {
        const rows = Array.from(
          document.querySelectorAll('table tbody tr, .scholarship-list tr'),
        );
        return rows
          .map((row) => {
            const cells = row.querySelectorAll('td');
            if (cells.length < 3) return null;
            const titleLink = row.querySelector('a');
            return {
              title: titleLink?.textContent?.trim(),
              url: (titleLink as HTMLAnchorElement)?.href,
              amountText:
                cells[cells.length - 2]?.textContent?.trim() || 'Varies',
              deadlineText:
                cells[cells.length - 1]?.textContent?.trim() || 'Varies',
              fieldOfStudy: currentField,
              snippet: row.textContent?.toLowerCase() || '',
            };
          })
          .filter(
            (item) =>
              item && item.title && !item.title.toLowerCase().includes('name'),
          );
      }, fieldOfStudy);

      this.logger.log(`ACQUIRED ${scrapedItems.length} TARGETS FROM PRIMARY.`);

      for (let i = 0; i < scrapedItems.length; i++) {
        const item = scrapedItems[i];
        if (!item) continue;
        const normalized = this.normalizationService.normalize({
          ...item,
          rewardValue: parseInt(item.amountText.replace(/[^0-9]/g, '')) || 0,
          deadline: this.parseDeadline(item.deadlineText),
          source: 'Scholarships.com',
        });
        await this.saveAndNotify(normalized);
        this.gateway.broadcastScrapeProgress(i + 1, scrapedItems.length);
      }
    } catch (err) {
      this.logger.error(`Primary infiltration failed: ${err.message}`);
    }
  }

  private async infiltrateSecondary(targetUrl: string, fieldOfStudy: string) {
    this.logger.log(`Adding secondary mock data for ${fieldOfStudy}...`);
    // Mock data for demo purposes - simulates additional scholarship sources
    const mockData = [
      {
        title: `${fieldOfStudy} Global Leaders Award`,
        snippet: `Exclusive secondary source opportunity for ${fieldOfStudy} innovators. Global eligibility.`,
        rewardValue: 12000,
        deadline: new Date(Date.now() + 1000 * 3600 * 24 * 60),
        fieldOfStudy: fieldOfStudy,
        url: 'https://tactical-source.com/global-leaders',
        source: 'Secondary Tactical Intel',
        allowedLevels: ['ANY'],
      },
    ];

    for (const item of mockData) {
      const normalized = this.normalizationService.normalize(item);
      await this.saveAndNotify(normalized);
    }
  }

  private async saveAndNotify(normalizedData: any) {
    const existing = await this.oppRepo.findOne({
      where: { title: normalizedData.title },
    });

    let saved: Opportunity;
    if (!existing) {
      saved = await this.oppRepo.save(normalizedData);
    } else {
      Object.assign(existing, normalizedData);
      saved = await this.oppRepo.save(existing);
    }

    await this.notifyUsers(saved);
  }

  private async notifyUsers(opportunity: Opportunity) {
    const profiles = await this.profileRepo.find({ relations: ['account'] });
    this.logger.debug(
      `Notifying ${profiles.length} profiles about: ${opportunity.title}`,
    );

    let notifiedCount = 0;
    for (const profile of profiles) {
      // Cast opportunity to any: it follows the legacy Opportunity schema but the engine expects CanonicalOpportunityEntity.
      // They are structurally similar enough for the basic filtering logic currently in use.
      const match = this.eligibilityEngine.evaluate(
        profile,
        opportunity as any,
      );

      const targetRoom = profile.account?.id || profile.id;

      this.logger.debug(
        `Profile ${profile.id}: ${match.verdict}, Score: ${match.overall_score}`,
      );

      if (match.verdict !== 'INELIGIBLE') {
        this.gateway.emitScoredTarget(targetRoom, {
          opportunity,
          match: {
            eligibilityVerdict: match.verdict,
            finalScore: match.overall_score,
            reasons: match.rejection_reasons || [],
            eligibilityScore: match.score_breakdown.discipline_match,
            urgencyScore: match.score_breakdown.deadline_urgency,
            rewardScore: match.score_breakdown.reward_value,
            isBeastMode: match.isBeastMode,
          },
        });
        notifiedCount++;
      }
    }

    this.logger.debug(`Notified ${notifiedCount}/${profiles.length} profiles`);
  }

  private parseDeadline(dateStr: string): Date {
    const cleanStr = dateStr.replace('Due Date:', '').trim();
    const d = new Date(cleanStr);
    return isNaN(d.getTime())
      ? new Date(Date.now() + 1000 * 3600 * 24 * 30)
      : d;
  }

  private async failsafeSeed(field: string) {
    this.logger.log(`Failsafe seeding for ${field}`);
    const rawFailsafe = {
      title: `${field} Excellence Grant`,
      snippet: `Emergency funding for ${field} specialists. GPA 3.0.`,
      rewardValue: 4500,
      deadline: new Date(Date.now() + 1000 * 3600 * 24 * 1.5),
      fieldOfStudy: field,
      url: 'https://example.com/failsafe',
      source: 'Internal Failsafe',
    };
    const normalized = this.normalizationService.normalize(rawFailsafe);
    await this.saveAndNotify(normalized);
  }
}
