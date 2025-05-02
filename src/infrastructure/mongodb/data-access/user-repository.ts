import mongoose from 'mongoose';
import { User } from '../models/user';
import { connectToDatabase } from '../mongo-db-connection';

export class UserRepository {
    /**
     * Ensures database connection before performing operations
     */
    private async ensureConnection(): Promise<void> {
        await connectToDatabase();
    }

        /**
     * Create a new user
     */
        async create(userData: {
            phone_number: string;
            name: {
                firstName: string;
                lastName: string;
            };
            imageId?: string;
            communities?: mongoose.Types.ObjectId[];
        }): Promise<User> {
            await this.ensureConnection();
            const user = new User(userData);
            return user.save();
        }
    

    /**
     * Find a user by their ID
     */
    async findById(id: string): Promise<User | null> {
        await this.ensureConnection();
        return User.findById(id);
    }

    /**
     * Find a user by phone number
     */
    async findByPhoneNumber(phoneNumber: string): Promise<User | null> {
        await this.ensureConnection();
        return User.findOne({phone_number: phoneNumber});
    }

    /**
     * Update a user by ID
     */
    async updateById(
        id: string,
        updateData: Partial<User>
    ): Promise<User | null> {
        await this.ensureConnection();
        return User.findByIdAndUpdate(id, updateData, { new: true });
    }

    /**
     * Delete a user by ID
     */
    async deleteById(id: string): Promise<User | null> {
        await this.ensureConnection();
        return User.findByIdAndDelete(id);
    }

    /**
     * Add a community to a user
     */
    async addCommunity(userId: string, communityId: mongoose.Types.ObjectId): Promise<User | null> {
        await this.ensureConnection();
        return User.findByIdAndUpdate(
            userId,
            { $addToSet: { communities: communityId } },
            { new: true }
        );
    }

    /**
     * Remove a community from a user
     */
    async removeCommunity(userId: string, communityId: mongoose.Types.ObjectId): Promise<User | null> {
        await this.ensureConnection();
        return User.findByIdAndUpdate(
            userId,
            { $pull: { communities: communityId } },
            { new: true }
        );
    }

    /**
     * Update a user's image ID
     * Doubles to remove or update image ID
     */
    async updateImageId(userId: string, imageId?: string): Promise<User | null> {
        await this.ensureConnection();
        return User.findByIdAndUpdate(
            userId,
            { image_id: imageId || null },
            { new: true }
        );
    }
    

}

// Export a singleton instance
export const userRepository = new UserRepository();