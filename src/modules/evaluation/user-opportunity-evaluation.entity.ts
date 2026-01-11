import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  Index,
  Unique,
} from 'typeorm';

@Entity('user_opportunity_evaluations')
@Unique(['user_id', 'canonical_opportunity_id'])
export class UserOpportunityEvaluationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  user_id: string;

  @Column()
  canonical_opportunity_id: string;

  @Column()
  eligibility_status: 'ELIGIBLE' | 'BORDERLINE' | 'INELIGIBLE';

  @Column({ type: 'json' })
  rejection_reasons: string[];

  @Column({ type: 'float', default: 0 })
  final_score: number;

  @Column({ type: 'json' })
  score_breakdown: Record<string, number>; // e.g. { proximity: 0.8, urgency: 0.5 }

  @Column({ type: 'boolean', default: false })
  is_seen: boolean;

  @CreateDateColumn()
  evaluated_at: Date;
}
