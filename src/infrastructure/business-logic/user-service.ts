import { LRUCache } from 'lru-cache';
import { userRepository } from '../mongodb/data-access/user-repository';
import { UpdateUser } from '@/core/entities/user';
import mongoose from 'mongoose';
import { User } from '../mongodb/models/user';

export class UserService {

    private userCache = new LRUCache<string, User>({
        max: 100000
    });

    public async getUserFromCache(userId: string) {
        if (this.userCache.has(userId)) {
            return this.userCache.get(userId);
        } else {
            const user = await userRepository.findById(new mongoose.Types.ObjectId(userId));
            if (user) {
                this.userCache.set(userId, user);
                return user;
            }
        }
    }

    public removeUserFromCache(userId: string): void {
        this.userCache.delete(userId);
    }

    public updateUserInCache(userId: string, user: User): void {
        this.userCache.set(userId, user);
    }

    public async getUserByPhoneNumber(phoneNumber: string): Promise<User | null> {
        return userRepository.findByPhoneNumber(phoneNumber);
    }

    public async updateUser(userId: string, updateData: UpdateUser) {

        const updateDataModel: Partial<User> = {
            ...updateData
        }
        const updatedUser = await userRepository.updateById(new mongoose.Types.ObjectId(userId), updateDataModel);

        if (!updatedUser) {
            throw new Error('User not found');
        }

        this.updateUserInCache(userId, updatedUser);
        return updatedUser;
    }

    async registerUser(
        phoneNumber: string,
        firstName: string,
        lastName: string,
        communityId: string
    ) {
        try {
        // Check if user already exists
        const existingUser = await userRepository.findByPhoneNumber(phoneNumber);
        if (existingUser) {
            throw new Error('User with this phone number already exists');
        }

        // Create new user
        const user = await userRepository.create({
            phone_number: phoneNumber,
            name: {
            firstName,
            lastName
            },
            communities: [new mongoose.Types.ObjectId(communityId)]
        });

        return user;
        } catch (error) {
        console.error('Error registering user:', error);
        throw error;
        }
    }

    async getUserProfile(userId: string) {
        return userRepository.findById(userId);
    }

    async updateUserProfile(
        userId: string,
        updateData: {
        firstName?: string;
        lastName?: string;
        imageId?: string;
        }
    ) {
        const formattedData: any = {};
        
        if (updateData.firstName || updateData.lastName) {
            formattedData.name = {};
        if (updateData.firstName) formattedData.name.firstName = updateData.firstName;
        if (updateData.lastName) formattedData.name.lastName = updateData.lastName;
        }
        
        if (updateData.imageId) {
        formattedData.imageId = updateData.imageId;
        }
        
        return userRepository.updateById(userId, formattedData);
    }

    async addUserToCommunity(userId: string, communityId: string) {
        return userRepository.addCommunity(userId, new mongoose.Types.ObjectId(communityId));
    }

    async removeUserFromCommunity(userId: string, communityId: string) {
        return userRepository.removeCommunity(userId, new mongoose.Types.ObjectId(communityId));
    }

    async deleteUser(userId: string) {
        return userRepository.deleteById(userId);
    }
}

export const userService = new UserService();