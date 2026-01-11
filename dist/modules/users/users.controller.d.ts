import { Repository } from 'typeorm';
import { UserEntity } from './user.entity';
import { EligibilityProfile } from '../../entities/eligibility-profile.entity';
export declare class UsersController {
    private userRepo;
    private profileRepo;
    constructor(userRepo: Repository<UserEntity>, profileRepo: Repository<EligibilityProfile>);
    create(userData: Partial<UserEntity>): Promise<UserEntity>;
    createProfile(profileData: Partial<EligibilityProfile>): Promise<EligibilityProfile>;
    getProfile(id: string): Promise<EligibilityProfile>;
    updateProfile(id: string, profileData: Partial<EligibilityProfile>): Promise<EligibilityProfile>;
    private checkCompleteness;
    findAll(): Promise<UserEntity[]>;
    findOne(id: string): Promise<UserEntity | null>;
}
