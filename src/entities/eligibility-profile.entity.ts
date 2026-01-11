import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserAccount } from './user-account.entity';

@Entity('eligibility_profiles')
export class EligibilityProfile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  country: string;

  @Column({ nullable: true })
  major: string;

  @Column({ nullable: true })
  educationLevel: string; // HighSchool, Undergrad, Masters, PhD

  @Column('float', { nullable: true })
  gpa: number;

  @Column('simple-array', { nullable: true })
  interests: string[];

  // Completeness tracking
  @Column({ default: false })
  isComplete: boolean;

  // Relationship to UserAccount (nullable - allows anonymous profiles initially, linked later)
  @OneToOne(() => UserAccount, (account) => account.profile, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  account: UserAccount;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
