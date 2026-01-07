import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
export declare class UsersController {
    private userRepo;
    constructor(userRepo: Repository<User>);
    create(userData: Partial<User>): Promise<User>;
    findOne(id: string): Promise<User | null>;
}
