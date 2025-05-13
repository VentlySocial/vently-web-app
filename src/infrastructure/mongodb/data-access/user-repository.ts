import mongoose from 'mongoose';
import { User, UpdateUser } from '../models/user';
import { BaseRepository } from './base-repository';
import { Community } from '../models/community';
import { communityRepository } from './community-repository';
import { toMongooseId } from '@/infrastructure/util.ts/mongooseId';

export class UserRepository extends BaseRepository<User, UpdateUser> {
    constructor() {
        super(User);
    }

    //READ OPERATIONS


    /**
     * Find a user by phone number
     * @param phoneNumber - The phone number of the user to find
     * @returns The user found
     */
    async findByPhoneNumber(phoneNumber: string): Promise<User[]> {
        await this.ensureConnection();
        return this.find({phone_number: phoneNumber});
    }

    
    /**
     * Find all users in a community
     * @param communityId - The ID of the community to find users in
     * @returns The users found
     */
    async findByCommunity(communityId: string): Promise<User[]> {
        await this.ensureConnection();
        return this.find({communities: {$in: [communityId]}});
    }

    /**
     * Find all communities a user is an admin of
     * @param userId - The ID of the user to find communities for
     * @returns The communities found
     */
    async findCommunitiesByAdmin(userId: string): Promise<Community[]> {
        await this.ensureConnection();
        const user = await this.findById(toMongooseId(userId));
        if (!user) {
            throw new Error('User not found');
        }
        const communities = await communityRepository.findByIds(user.communities);
        return communities;
    }
}

// Export a singleton instance
export const userRepository = new UserRepository();