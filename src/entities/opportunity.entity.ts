import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Score } from './score.entity';

export type DisciplineGroup =
  | 'ENGINEERING'
  | 'BIO_SCIENCES'
  | 'HEALTH'
  | 'CS_IT'
  | 'ARTS'
  | 'BUSINESS'
  | 'SOCIAL_SCIENCES'
  | 'PHYSICAL_SCIENCES'
  | 'EDUCATION'
  | 'LAW_LEGAL'
  | 'ENVIRONMENTAL'
  | 'ANY';

export type EducationLevel = 'UG' | 'PG' | 'PHD';

@Entity()
export class Opportunity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column('text')
  requirements: string;

  @Column()
  source: string;

  @Column({ nullable: true })
  sourceUrl: string;

  @Column('simple-array')
  allowedCountries: string[]; // Store "ANY" as a single element array for simplicity in simple-array

  @Column('simple-array', { nullable: true })
  excludedCountries: string[];

  @Column('simple-array')
  allowedMajors: string[];

  @Column('simple-array', { nullable: true })
  excludedMajors: string[];

  @Column('simple-array')
  allowedLevels: string[];

  @Column({
    type: 'varchar',
    default: 'ANY',
  })
  disciplineGroup: DisciplineGroup;

  @Column()
  deadline: Date;

  @Column('float', { nullable: true })
  rewardValueUSD: number;

  @Column('float', { default: 1.0 })
  confidenceScore: number;

  @Column({ default: 'active' })
  status: string;

  @OneToMany(() => Score, (score) => score.opportunity)
  scores: Score[];
}
