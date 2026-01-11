import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('canonical_opportunities')
export class CanonicalOpportunityEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column()
  source_id: string; // References raw_opportunities.source_id or similar

  @Column()
  url: string;

  @Column()
  deadline: Date;

  @Column({ nullable: true })
  amount_value: number;

  @Column({ nullable: true })
  amount_currency: string;

  @Column({ type: 'simple-array', nullable: true })
  disciplines: string[]; // Normalized list of disciplines

  @Column({ type: 'simple-array', nullable: true })
  countries: string[];

  @Column({ type: 'simple-array', nullable: true })
  education_levels: string[];

  @Column({ type: 'float', default: 0 })
  confidence_score: number; // 0-1, how trusted this data is

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
