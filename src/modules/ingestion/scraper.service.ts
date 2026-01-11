import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RawOpportunityEntity } from './raw-opportunity.entity';
import * as puppeteer from 'puppeteer';

@Injectable()
export class ScraperService {
  private readonly logger = new Logger(ScraperService.name);

  constructor(
    @InjectRepository(RawOpportunityEntity)
    private rawRepo: Repository<RawOpportunityEntity>,
  ) {}

  async scrape(fieldOfStudy: string = 'Computer Science') {
    this.logger.log(
      `COMMENCING LIVE SCRAPE OPERATIONS FOR [${fieldOfStudy}]...`,
    );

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

      const url = `https://www.scholarships.com/financial-aid/college-scholarships/scholarship-directory/academic-major/${slug}`;

      await this.infiltratePrimary(page, url, fieldOfStudy);
    } catch (error) {
      this.logger.error(`SCRAPE FAILED: ${error.message}`);
    } finally {
      if (browser) await browser.close();
    }
  }

  private async infiltratePrimary(
    page: puppeteer.Page,
    targetUrl: string,
    fieldOfStudy: string,
  ) {
    this.logger.log(`Targeting Primary Source: ${targetUrl}`);
    try {
      const response = await page.goto(targetUrl, {
        waitUntil: 'networkidle2',
        timeout: 45000,
      });

      if (response && response.status() === 404) {
        this.logger.warn(
          `404 detected for ${targetUrl}. Aborting sector scan.`,
        );
        return;
      }

      await page.waitForSelector('table', { timeout: 15000 }).catch(() => {});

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

      this.logger.log(`ACQUIRED ${scrapedItems.length} RAW INTEL ITEMS.`);

      for (const item of scrapedItems) {
        if (!item) continue;

        // Save as Untrusted Raw Data
        // Ideally checking for duplicates here to avoid infinite raw growth
        // Simple duplicate check: URL + Source
        const exists = await this.rawRepo.findOne({
          where: { url: item.url, source_id: 'scholarships.com' },
        });

        if (!exists) {
          const raw = this.rawRepo.create({
            source_id: 'scholarships.com',
            url: item.url,
            raw_data: item, // Store the raw JSON exact match
            is_processed: false,
          });
          await this.rawRepo.save(raw);
        }
      }
      this.logger.log(
        `Ingested ${scrapedItems.length} items into raw storage.`,
      );
    } catch (err) {
      this.logger.error(`Primary infiltration failed: ${err.message}`);
    }
  }
}
