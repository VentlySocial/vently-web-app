import { LRUCache } from 'lru-cache';
import { userRepository } from '../mongodb/data-access/user-repository';
import mongoose from 'mongoose';
import { User, UpdateUser } from '@/infrastructure/mongodb/models/user';
import { toMongooseId } from '../util.ts/mongooseId';
import { normalizePhoneNumber } from '../util.ts/phoneNumber';
export class UserService {

    /**
     * Cache for users
     * functions should be called within methods anytime a user is updated or retrieved
     */
    private userCache = new LRUCache<string, User>({
        max: 100000
    });

    public async getUserFromCache(userId: string) {
        if (this.userCache.has(userId)) {
            return this.userCache.get(userId);
        } else {
            const user = await userRepository.findById(toMongooseId(userId));
            if (user) {
                this.userCache.set(userId, user);
                return user;
            }
        }
    }

    public updateUserInCache(userId: string, user: User): void {
        this.userCache.set(userId, user);
    }

    public removeUserFromCache(userId: string): void {
        this.userCache.delete(userId);
    }


    /**
     * Get user profile
     * @param userId - The id of the user to get
     * @returns The user profile
     */

    async getUserProfile(userId: string) {
        return userRepository.findById(toMongooseId(userId));
    }

    /**
     * Get user by phone number
     * @param phoneNumber - The phone number of the user to get
     * @returns The user profile
     */
    public async getUserByPhoneNumber(phoneNumber: string): Promise<User | null> {
        return userRepository.findByPhoneNumber(normalizePhoneNumber(phoneNumber));
    }

    /**
     * Update user
     * @param userId - The id of the user to update
     * @param updateData - The data to update the user with
     *  -note that updateData is limited to the fields that can be updated
     * @returns The updated user
     */
    public async updateUser(userId: string, updateData: UpdateUser) {

        const updatedUser = await userRepository.updateById(new mongoose.Types.ObjectId(userId), updateData);

        if (!updatedUser) {
            throw new Error('User not found');
        }

        this.updateUserInCache(userId, updatedUser);
        return updatedUser;
    }

    /**
     * Update user phone number
     * @param userId - The id of the user to update
     * @param phoneNumber - The new phone number
     * @returns The updated user
     */
    public async updateUserPhoneNumber(userId: string, phoneNumber: string) {
        return userRepository.updatePhoneNumber(userId, normalizePhoneNumber(phoneNumber));
    }

    /**
     * Update user name
     * @param userId - The id of the user to update
     * @param name - The new name
     * @returns The updated user
     */
    public async updateUserName(userId: string, name: {
        firstName: string;
        lastName: string;
    }) {
        return userRepository.updateName(userId, name);
    }

    /**
     * Update user image
     * @param userId - The id of the user to update
     * @param imageURL - The new image URL
     * @returns The updated user
     */
    public async updateUserImage(userId: string, imageURL?: string) {
        return userRepository.updateImageURL(userId, imageURL);
    }
    

    /**
     * Add user to community
     * @param userId - The id of the user to add
     * @param communityId - The id of the community to add the user to
     * @returns The updated user
     */

    async removeUserFromCommunity(userId: string, communityId: string) {
        return userRepository.removeCommunity(userId, new mongoose.Types.ObjectId(communityId));
    }

    async deleteUser(userId: string) {
        return userRepository.deleteById(userId);
    }
}

export const userService = new UserService();