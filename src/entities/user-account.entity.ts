import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToOne,
} from 'typeorm';
import { EligibilityProfile } from './eligibility-profile.entity';
// import { EligibilityProfile } from './eligibility-profile.entity';

@Entity('user_accounts')
export class UserAccount {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  email: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ nullable: true })
  lastLoginAt: Date;

  // Optional: Link to a profile if they have one
  @OneToOne(() => EligibilityProfile, (profile) => profile.account, {
    nullable: true,
  })
  profile: EligibilityProfile;
}
