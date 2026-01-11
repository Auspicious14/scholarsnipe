import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('raw_opportunities')
export class RawOpportunityEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  source_id: string; // e.g., 'scraper-1', 'api-x'

  @Column()
  url: string;

  @Column({ type: 'json' })
  raw_data: Record<string, any>; // Store the complete scraped JSON blob

  @Column({ default: false })
  is_processed: boolean;

  @Column({ nullable: true })
  processing_error: string;

  @CreateDateColumn()
  fetched_at: Date;
}
