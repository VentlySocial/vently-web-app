import { LRUCache } from 'lru-cache';
import { userRepository } from '../mongodb/data-access/user-repository';
import { User, UpdateUser } from '@/infrastructure/mongodb/models/user';
import { toMongooseId } from '../util.ts/mongooseId';
import { normalizePhoneNumber } from '../util.ts/phoneNumber';
export class UserService {

    /**
     * Cache for users
     * functions should be called within methods anytime a user is updated or retrieved
     * README: cache should be updated anytime a user is updated, made, retrieved from db
     * cache can be read from anytime we just want to read data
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
            throw new Error('User not found');
        }
    }

    /**
     * Get users from cache
     * @param userIds - The IDs of the users to get
     * @returns The users found, and the ids that were not found
     */
    public async getUsersFromCache(userIds: string[]) {
        // Get all users from cache in one pass
        const { users, missingIds } = userIds.reduce((acc, userId) => {
            const user = this.userCache.get(userId);
            if (user) {
                acc.users.push(user);
            } else {
                acc.missingIds.push(userId);
            }
            return acc;
        }, { users: [] as User[], missingIds: [] as string[] });

        // If we have missing users, fetch them from DB
        if (missingIds.length > 0) {
            const usersFromDb = await userRepository.findByIds(missingIds.map(toMongooseId));
            
            // Update cache and add to users array
            usersFromDb.forEach(user => {
                this.userCache.set(user.id, user);
                users.push(user);
            });
        }

        // Calculate non-existent users by comparing original IDs with found users
        const foundIds = new Set(users.map(user => user.id));
        const nonExistentUsers = userIds.filter(id => !foundIds.has(id));

        return { users, nonExistentUsers };
    }

    public updateUserInCache(userId: string, user: User): void {
        this.userCache.set(userId, user);
    }

    public removeUserFromCache(userId: string): void {
        this.userCache.delete(userId);
    }

    public clearUserCache(): void {
        this.userCache.clear();
    }
    
    
    /**
     * Create a user
     * @param user - The user to create
     * @returns The created user
     * TODO: ask brian if we should be limiting the fields that can be created, ex not allow a date_created field
     */
    async createUser(user: User) {
        user.phone_number = normalizePhoneNumber(user.phone_number);
        const createdUser = await userRepository.create(user);
        this.updateUserInCache(createdUser.id, createdUser);
        return createdUser;
    }

    /**
     * Get user profile
     * @param userId - The id of the user to get
     * @returns The user profile
     * TODO: ask brian if we should update cache in instances like this
     */
    async getUserById(userId: string) {
        const user = await userRepository.findById(toMongooseId(userId));
        if (user) {
            this.updateUserInCache(userId, user);
        }
        return user;
    }

    /**
     * Get users by IDs
     * @param userIds - The IDs of the users to get
     * @returns The users found
     */
    async getUsersByIds(userIds: string[]) {
        return userRepository.findByIds(userIds.map(toMongooseId));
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
     * Update user
     * @param userId - The id of the user to update
     * @param updateData - The data to update the user with
     *  -note that updateData is limited to the fields that can be updated
     * @returns The updated user
     */
    public async updateUser(userId: string, updateData: UpdateUser) {

        const updatedUser = await userRepository.updateById(toMongooseId(userId), updateData);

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
        const updatedUser = await userRepository.updatePhoneNumber(toMongooseId(userId), normalizePhoneNumber(phoneNumber));
        if (!updatedUser) {
            throw new Error('User not found');
        }
        this.updateUserInCache(userId, updatedUser);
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
        this.updateUserInCache(userId, updatedUser);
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
        this.updateUserInCache(userId, updatedUser);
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
        this.updateUserInCache(userId, updatedUser);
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
        this.updateUserInCache(userId, updatedUser);
        return updatedUser;
    }

    /**
     * Delete user
     * @param userId - The id of the user to delete
     * @returns The deleted user
     */
    async deleteUser(userId: string) {
        const deletedUser = await userRepository.deleteById(toMongooseId(userId));
        if (!deletedUser) {
            throw new Error('User not found');
        }
        this.removeUserFromCache(userId);
        return deletedUser;
    }
}

export const userService = new UserService();