import { Injectable, Logger } from '@nestjs/common';
import { DisciplineGroup, EducationLevel, DISCIPLINE_MAP } from './types';

@Injectable()
export class NormalizationService {
  private readonly logger = new Logger(NormalizationService.name);

  normalize(raw: any): any {
    const title = raw.title || 'Untitled Opportunity';
    const snippet = (raw.snippet || '').toLowerCase();
    const requirements = (raw.requirements || '').toLowerCase();
    const text = (title + ' ' + snippet + ' ' + requirements).toLowerCase();

    // 1. Resolve Discipline Group
    const disciplineGroup = this.resolveDisciplineGroup(text, raw.fieldOfStudy);

    // 2. Resolve Allowed Countries
    const { allowedCountries, excludedCountries } = this.resolveCountries(text);

    // 3. Resolve Allowed Majors
    const { allowedMajors, excludedMajors } = this.resolveMajors(
      text,
      raw.fieldOfStudy,
    );

    // 4. Resolve Allowed Levels
    const allowedLevels = this.resolveLevels(text);

    // 5. Confidence Score Calculation
    const confidenceScore = this.calculateConfidence(raw);

    return {
      title,
      description:
        raw.description || `Opportunity for ${disciplineGroup} students.`,
      requirements: raw.requirements || 'Visit source for full details.',
      source: raw.source || 'Unknown Source',
      sourceUrl: raw.sourceUrl || raw.url,
      allowedCountries,
      excludedCountries,
      allowedMajors,
      excludedMajors,
      allowedLevels,
      disciplineGroup,
      deadline: raw.deadline || new Date(),
      rewardValueUSD: raw.rewardValue || raw.rewardValueUSD || 0,
      confidenceScore,
      status: 'active',
    };
  }

  private resolveDisciplineGroup(
    text: string,
    fieldOfStudy: string,
  ): DisciplineGroup {
    const field = (fieldOfStudy || '').toLowerCase();
    const cleanText = text.toLowerCase();

    // 1. Match by profile field of study first
    for (const group of Object.keys(DISCIPLINE_MAP) as DisciplineGroup[]) {
      const config = DISCIPLINE_MAP[group];
      if (config.majors.some((m) => field.includes(m.toLowerCase()))) {
        return group;
      }
    }

    // 2. Fallback to keyword matching in text
    for (const group of Object.keys(DISCIPLINE_MAP) as DisciplineGroup[]) {
      const config = DISCIPLINE_MAP[group];
      if (config.keywords.some((key) => cleanText.includes(key))) {
        return group;
      }
    }

    return 'ANY';
  }

  private resolveCountries(text: string): {
    allowedCountries: string[] | 'ANY';
    excludedCountries: string[];
  } {
    if (
      text.includes('u.s. citizen') ||
      text.includes('us citizen') ||
      text.includes('united states')
    ) {
      return { allowedCountries: ['USA'], excludedCountries: [] };
    }
    if (text.includes('canadian citizen') || text.includes('canada')) {
      return { allowedCountries: ['Canada'], excludedCountries: [] };
    }
    return { allowedCountries: ['ANY'], excludedCountries: [] };
  }

  private resolveMajors(
    text: string,
    fieldOfStudy: string,
  ): { allowedMajors: string[] | 'ANY'; excludedMajors: string[] } {
    const allowed: string[] = [];
    if (fieldOfStudy && fieldOfStudy !== 'ANY') {
      allowed.push(fieldOfStudy);
    }

    // Check for explicit exclusions
    const excluded: string[] = [];
    if (
      text.includes('no engineering') ||
      text.includes('except engineering')
    ) {
      excluded.push('Engineering');
    }

    return {
      allowedMajors: allowed.length > 0 ? allowed : ['ANY'],
      excludedMajors: excluded,
    };
  }

  private resolveLevels(text: string): EducationLevel[] | 'ANY' {
    const levels: EducationLevel[] = [];
    if (
      text.includes('undergraduate') ||
      text.includes('bachelor') ||
      text.includes('undergrad')
    )
      levels.push('UG');
    if (text.includes('graduate') || text.includes('master')) levels.push('PG');
    if (text.includes('phd') || text.includes('doctoral')) levels.push('PHD');

    return levels.length > 0 ? levels : ['UG', 'PG']; // Default to UG and PG if unknown
  }

  private calculateConfidence(raw: any): number {
    let score = 0.5;
    if (raw.title) score += 0.1;
    if (raw.rewardValue || raw.amountText) score += 0.1;
    if (raw.deadline) score += 0.1;
    if (raw.url || raw.sourceUrl) score += 0.2;
    return Math.min(1.0, score);
  }
}
