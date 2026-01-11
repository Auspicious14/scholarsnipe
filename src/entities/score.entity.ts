import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { Opportunity } from './opportunity.entity';

@Entity()
@Index(['user', 'opportunity'], { unique: true })
export class Score {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.scores)
  user: User;

  @ManyToOne(() => Opportunity, (opp) => opp.scores)
  opportunity: Opportunity;

  @Column('float')
  eligibilityScore: number;

  @Column('float')
  urgencyScore: number;

  @Column('float')
  rewardScore: number;

  @Column('float')
  totalScore: number;

  @Column({ default: false })
  isBeastModeMatch: boolean;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  calculatedAt: Date;
}
