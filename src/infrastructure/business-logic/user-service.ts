import { UserRepository, userRepository } from '../mongodb/data-access/user-repository';
import { User, UpdateUser } from '@/infrastructure/mongodb/models/user';
import { normalizePhoneNumber } from '../util.ts/phoneNumber';
import { BaseService } from './base-service';
import { communityService } from './community-service';

export class UserService extends BaseService<User, UpdateUser, UserRepository> {

    constructor() {
        super(User, userRepository);
        this.cleanCreate = async (items: User[]): Promise<User[]> => {
            return items.map(item => {
                item.phone_number = normalizePhoneNumber(item.phone_number);
                item.image_url = item.image_url || null;
                return item;
            });
        }
        this.cleanUpdate = async (items: UpdateUser[]): Promise<UpdateUser[]> => {
            return items.map(item => {
                if (item.phone_number) {
                    item.phone_number = normalizePhoneNumber(item.phone_number);
                }
                return item;
            });
        }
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
        return users;
    }
    
    /**
     * Add user to community    
     * @param userId - The id of the user to add
     * @param communityId - The id of the community to add the user to
     * @returns The updated user
     * TODO: add call to community service to update community's admin lis or call this function in community service
     */
    async addUserToCommunity(userId: string, communityId: string): Promise<User | null> {
        const result = await communityService.addUserAsAdmin(userId, communityId);
        return result.user;
    }

    /**
     * Add user to community
     * @param userId - The id of the user to add
     * @param communityId - The id of the community to add the user to
     * @returns The updated user
     */
    async removeUserFromCommunity(userId: string, communityId: string): Promise<User | null> {
        const result = await communityService.removeUserAsAdmin(userId, communityId);
        return result.user;
    }

}

export const userService = new UserService();