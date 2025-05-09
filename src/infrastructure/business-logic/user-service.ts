import { UserRepository, userRepository } from '../mongodb/data-access/user-repository';
import { User, UpdateUser } from '@/infrastructure/mongodb/models/user';
import { toMongooseId } from '../util.ts/mongooseId';
import { normalizePhoneNumber } from '../util.ts/phoneNumber';
import { BaseService } from './base-service';
import { communityService } from './community-service';

export class UserService extends BaseService<User, UpdateUser, UserRepository> {

    constructor() {
        super(User, userRepository);
        this.cleanCreate = async (item: User): Promise<User> => {
            item.phone_number = normalizePhoneNumber(item.phone_number);
            return Promise.resolve(item);
        }
        this.cleanUpdate = async (item: UpdateUser): Promise<UpdateUser> => {
            if (item.phone_number) {
                item.phone_number = normalizePhoneNumber(item.phone_number);
            }
            return Promise.resolve(item);
        }
    }

    /**
     * Get user by name
     * @param name - The name of the user to get
     * @returns The user profile
     */
    async getUsersByName(name: string): Promise<User[]> {
        const users = await this.repository.findByName(name);
        if (users.length === 0) {
            throw new Error('No users found');
        }
        users.forEach(user => {
            this.updateItemInCache(user.id, user);
        });
        return users;
    }

    /**
     * Get user by phone number
     * @param phoneNumber - The phone number of the user to get
     * @returns The user profile
     */
    public async getUsersByPhoneNumber(phoneNumber: string): Promise<User[]> {
        const users = await this.repository.findByPhoneNumber(normalizePhoneNumber(phoneNumber));
        if (users.length === 0) {
            throw new Error('User not found');
        }
        users.forEach(user => {
            this.updateItemInCache(user.id, user);
        });
        return users;
    }

    /**
     * Update user phone number
     * @param userId - The id of the user to update
     * @param phoneNumber - The new phone number
     * @returns The updated user
     */
    public async updateUserPhoneNumber(userId: string, phoneNumber: string): Promise<User> {
        const updatedUser = await this.repository.updatePhoneNumber(toMongooseId(userId), normalizePhoneNumber(phoneNumber));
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
    }): Promise<User> {
        const updatedUser = await this.repository.updateName(toMongooseId(userId), name);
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
    public async updateUserImage(userId: string, imageURL?: string): Promise<User> {
        const updatedUser = await this.repository.updateImageURL(toMongooseId(userId), imageURL);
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
    async addUserToCommunity(userId: string, communityId: string): Promise<User | null> {
        const { user, community } = await communityService.addUserAsAdmin(userId, communityId);
        if (user instanceof User) {
            this.updateItemInCache(userId, user);
        }
        return user;
    }

    /**
     * Add user to community
     * @param userId - The id of the user to add
     * @param communityId - The id of the community to add the user to
     * @returns The updated user
     */

    async removeUserFromCommunity(userId: string, communityId: string): Promise<User | null> {
        const { user, community } = await communityService.removeUserAsAdmin(userId, communityId);
        if (user instanceof User) {
            this.updateItemInCache(userId, user);
        }
        return user;
    }

}

export const userService = new UserService();