import { userRepository, UserRepository } from '../mongodb/data-access/user-repository';
import { User, UpdateUser } from '@/infrastructure/mongodb/models/user';
import { toMongooseId } from '../util.ts/mongooseId';
import { normalizePhoneNumber } from '../util.ts/phoneNumber';
import { BaseService } from './base-service';

export class UserService extends BaseService<User, UpdateUser, UserRepository> {

    constructor() {
        super(User, userRepository);
        this.cleanCreate = (item: User) => {
            item.phone_number = normalizePhoneNumber(item.phone_number);
            return item;
        }
        this.cleanUpdate = (item: UpdateUser) => {
            if (item.phone_number) {
                item.phone_number = normalizePhoneNumber(item.phone_number);
            }
            return item;
        }
    }

    /**
     * Get user by name
     * @param name - The name of the user to get
     * @returns The user profile
     */
    async getUserByName(name: string) {
        return userRepository.findByName(name);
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
     * Update user phone number
     * @param userId - The id of the user to update
     * @param phoneNumber - The new phone number
     * @returns The updated user
     */
    public async updateUserPhoneNumber(userId: string, phoneNumber: string) {
        const updatedUser = await userRepository.updatePhoneNumber(toMongooseId(userId), normalizePhoneNumber(phoneNumber));
        if (!updatedUser) {
            throw new Error('User not found');
        }
        this.updateItemInCache(userId, updatedUser);
        return updatedUser;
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
        const updatedUser = await userRepository.updateName(toMongooseId(userId), name);
        if (!updatedUser) {
            throw new Error('User not found');
        }
        this.updateItemInCache(userId, updatedUser);
        return updatedUser;
    }

    /**
     * Update user image
     * @param userId - The id of the user to update
     * @param imageURL - The new image URL
     * @returns The updated user
     */
    public async updateUserImage(userId: string, imageURL?: string) {
        const updatedUser = await userRepository.updateImageURL(toMongooseId(userId), imageURL);
        if (!updatedUser) {
            throw new Error('User not found');
        }
        this.updateItemInCache(userId, updatedUser);
        return updatedUser;
    }
    

    /**
     * Add user to community    
     * @param userId - The id of the user to add
     * @param communityId - The id of the community to add the user to
     * @returns The updated user
     * TODO: add call to community service to update community's admin lis or call this function in community service
     */
    async addUserToCommunity(userId: string, communityId: string) {
        const updatedUser = await userRepository.addCommunity(toMongooseId(userId), toMongooseId(communityId));
        if (!updatedUser) {
            throw new Error('User not found');
        }
        this.updateItemInCache(userId, updatedUser);
        return updatedUser;
    }

    /**
     * Add user to community
     * @param userId - The id of the user to add
     * @param communityId - The id of the community to add the user to
     * @returns The updated user
     */

    async removeUserFromCommunity(userId: string, communityId: string) {
        const updatedUser = await userRepository.removeCommunity(toMongooseId(userId), toMongooseId(communityId));
        if (!updatedUser) {
            throw new Error('User not found');
        }
        this.updateItemInCache(userId, updatedUser);
        return updatedUser;
    }

}

export const userService = new UserService();