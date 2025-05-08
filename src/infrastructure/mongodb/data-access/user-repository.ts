import mongoose from 'mongoose';
import { User, UpdateUser } from '../models/user';
import { BaseRepository } from './base-repository';
import { Community } from '../models/community';
import { communityRepository } from './community-repository';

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
        return this.model.find({phone_number: phoneNumber});
    }


    /**
     * Find users by name (partial match)
     * @param name - The name of the user to find
     *  -note that name is a full string, not first and last, mongodb covers partial matches automatically
     * @returns The users found
     */
    async findByName(name: string): Promise<User[]> {
        await this.ensureConnection();
        return this.model.find(
            { $text: { $search: name } },
            { score: { $meta: "textScore" } }
        ).sort({ score: { $meta: "textScore" } });
    }

    
    /**
     * Find all users in a community
     * @param communityId - The ID of the community to find users in
     * @returns The users found
     */
    async findByCommunity(communityId: string): Promise<User[]> {
        await this.ensureConnection();
        return this.model.find({communities: {$in: [communityId]}});
    }

    /**
     * Find all communities a user is an admin of
     * @param userId - The ID of the user to find communities for
     * @returns The communities found
     */
    async findCommunitiesByAdmin(userId: string): Promise<Community[]> {
        await this.ensureConnection();
        const user = await this.model.findById(userId);
        if (!user) {
            throw new Error('User not found');
        }
        const communities = await communityRepository.findByIds(user.communities);
        return communities;
    }

    //UPDATE OPERATIONS
    /**
     * Update a user's image URL
     * Doubles to remove or update image URL
     * @param userId - The ID of the user to update
     * @param imageURL - The new image URL
     * @returns The updated user 
     */
    async updateImageURL(userId: mongoose.Types.ObjectId, imageURL?: string): Promise<User | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            userId,
            { image_url: imageURL || null },
            { new: true }
        );
    }
    
    /**
     * Update a user's name
     * @param userId - The ID of the user to update
     * @param name - The new name
     * @returns The updated user 
     */
    async updateName(userId: mongoose.Types.ObjectId, name: {
        firstName: string;
        lastName: string;
    }): Promise<User | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            userId, 
            { 
                name: {
                    first_name: name.firstName,
                    last_name: name.lastName
                }
            }, 
            { new: true }
        );
    }

    /**
     * Update a user's phone number
     * @param userId - The ID of the user to update
     * @param phoneNumber - The new phone number
     * @returns The updated user
     */
    async updatePhoneNumber(userId: mongoose.Types.ObjectId, phoneNumber: string): Promise<User | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            userId, 
            { phone_number: phoneNumber }, 
            { new: true }
        );
    }

    /**
     * Add a community to a user
     * @param userId - The ID of the user to update
     * @param communityId - The ID of the community to add
     * @returns The updated user
     * -should be called in tandem with CommunityRmongoose.TypeA.Objec Id */
    async addCommunity(userId: mongoose.Types.ObjectId, communityId: mongoose.Types.ObjectId): Promise<User | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            userId,
            { $addToSet: { communities: communityId } },
            { new: true }
        );
    }

    //DELETE OPERATIONS
    /**
     * Remove a community from a user
     * @param userId - The ID of the user to update
     * @param communityId - The ID of the community to remove
     * @returns The updated user
     * -should be called in tandem with CommunityRepositmongoose.Typei.Objec Id */
    async removeCommunity(userId: mongoose.Types.ObjectId, communityId: mongoose.Types.ObjectId): Promise<User | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            userId,
            { $pull: { communities: communityId } },
            { new: true }
        );
    }
}

// Export a singleton instance
export const userRepository = new UserRepository();