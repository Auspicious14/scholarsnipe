import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from './user.entity';
import { UserAccount } from '../../entities/user-account.entity';
import { EligibilityProfile } from '../../entities/eligibility-profile.entity';
import { UsersController } from './users.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity, UserAccount, EligibilityProfile]),
  ],
  controllers: [UsersController],
  exports: [TypeOrmModule],
})
export class UsersModule {}
