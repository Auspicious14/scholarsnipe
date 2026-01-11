import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Patch,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './user.entity';
import { EligibilityProfile } from '../../entities/eligibility-profile.entity';

@Controller('users') // Keeping legacy prefix for now, but adding profiles
export class UsersController {
  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
    @InjectRepository(EligibilityProfile)
    private profileRepo: Repository<EligibilityProfile>,
  ) {}

  @Post()
  async create(@Body() userData: Partial<UserEntity>) {
    const user = this.userRepo.create(userData);
    return this.userRepo.save(user);
  }

  @Post('profiles')
  async createProfile(@Body() profileData: Partial<EligibilityProfile>) {
    const profile = this.profileRepo.create({
      ...profileData,
      isComplete: this.checkCompleteness(profileData),
    });
    return this.profileRepo.save(profile);
  }

  @Get('profiles/:id')
  async getProfile(@Param('id') id: string) {
    const profile = await this.profileRepo.findOne({ where: { id } });
    if (!profile) throw new NotFoundException('Profile not found');
    return profile;
  }

  @Patch('profiles/:id')
  async updateProfile(
    @Param('id') id: string,
    @Body() profileData: Partial<EligibilityProfile>,
  ) {
    const profile = await this.profileRepo.findOne({ where: { id } });
    if (!profile) throw new NotFoundException('Profile not found');

    Object.assign(profile, profileData);
    profile.isComplete = this.checkCompleteness(profile);

    return this.profileRepo.save(profile);
  }

  private checkCompleteness(profile: Partial<EligibilityProfile>): boolean {
    // Basic criteria for completeness
    return !!(
      profile.country &&
      profile.major &&
      profile.educationLevel &&
      profile.gpa
    );
  }

  @Get()
  async findAll() {
    return this.userRepo.find();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.userRepo.findOne({ where: { id } });
  }
}
