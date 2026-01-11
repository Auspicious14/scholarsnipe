import { Injectable, Logger } from '@nestjs/common';
import { DisciplineMapper } from './discipline-mapper';
import { ConfidenceScorer } from './confidence-scorer';

@Injectable()
export class NormalizationService {
  private readonly logger = new Logger(NormalizationService.name);

  constructor(
    private readonly disciplineMapper: DisciplineMapper,
    private readonly confidenceScorer: ConfidenceScorer,
  ) {}

  normalize(raw: any) {
    const title = raw.title || 'Untitled Opportunity';
    const description = raw.description || '';
    const snippet = (raw.snippet || '').toLowerCase();
    const requirements = (raw.requirements || '').toLowerCase();
    const text = (
      title +
      ' ' +
      description +
      ' ' +
      snippet +
      ' ' +
      requirements
    ).toLowerCase();

    // 1. Resolve Discipline Group
    const disciplineGroup = this.disciplineMapper.mapDiscipline(
      text,
      raw.fieldOfStudy,
    );

    // 2. Resolve Allowed Countries
    const { allowedCountries, excludedCountries } = this.resolveCountries(text);

    // 3. Resolve Allowed Majors (using text analysis if needed, or mapping)
    // For now, simpler major extraction or use discipline
    const allowedMajors = raw.fieldOfStudy ? [raw.fieldOfStudy] : [];

    // 4. Resolve Allowed Levels
    const allowedLevels = this.resolveLevels(text);

    // 5. Confidence Score
    const confidenceScore = this.confidenceScorer.calculate(raw);

    return {
      title,
      description:
        description || `Opportunity for ${disciplineGroup} students.`,
      requirements: raw.requirements || '',
      source_id: raw.source_id || 'unknown',
      url: raw.url || raw.sourceUrl,
      allowedCountries,
      excludedCountries,
      allowedMajors,
      allowedLevels,
      disciplines: [disciplineGroup], // Canonical entity uses array
      deadline: raw.deadline
        ? new Date(raw.deadline)
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Default 30 days
      rewardValueUSD: raw.rewardValue || 0, // normalization needs robust money parsing ideally
      confidence_score: confidenceScore,
    };
  }

  private resolveCountries(text: string): {
    allowedCountries: string[];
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

  private resolveLevels(text: string): string[] {
    const levels: string[] = [];
    if (
      text.includes('undergraduate') ||
      text.includes('bachelor') ||
      text.includes('undergrad')
    )
      levels.push('UG');
    if (text.includes('graduate') || text.includes('master')) levels.push('PG');
    if (text.includes('phd') || text.includes('doctoral')) levels.push('PHD');

    return levels.length > 0 ? levels : ['UG', 'PG']; // Default
  }
}
