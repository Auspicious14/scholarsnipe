import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Score } from './score.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  email: string;

  @Column()
  fullName: string;

  @Column()
  country: string;

  @Column()
  educationLevel: string; // HighSchool, Undergrad, Masters, PhD

  @Column()
  fieldOfStudy: string;

  @Column('float')
  gpa: number;

  @Column('simple-array', { nullable: true })
  interests: string[];

  @OneToMany(() => Score, (score) => score.user)
  scores: Score[];
}
