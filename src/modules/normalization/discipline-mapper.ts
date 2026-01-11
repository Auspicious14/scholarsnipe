import { Injectable } from '@nestjs/common';

import { DISCIPLINE_MAP, DisciplineGroup } from '../opportunities/types';

@Injectable()
export class DisciplineMapper {
  mapDiscipline(text: string, fieldOfStudy: string): DisciplineGroup {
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
}
