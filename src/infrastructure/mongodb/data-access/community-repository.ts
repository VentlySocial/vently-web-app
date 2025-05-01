import mongoose from 'mongoose';
import { Community } from '../models/community';
import { BaseRepository } from './base-repository';

export class CommunityRepository extends BaseRepository<Community> {
    constructor() {
        super(Community);
    }

    /**
     * Find a community by name
     */
    async findByName(name: string): Promise<Community | null> {
        await this.ensureConnection();
        return this.model.findOne({ name });
    }

    /**
     * Find communities by creator
     */
    async findByCreator(creatorId: mongoose.Types.ObjectId): Promise<Community[]> {
        await this.ensureConnection();
        return this.model.find({ creator: creatorId });
    }

    /**
     * Add a member to a community
     */
    async addMember(communityId: string, userId: mongoose.Types.ObjectId): Promise<Community | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
        communityId,
        { $addToSet: { members: userId } },
        { new: true }
        );
    }

    /**
     * Remove a member from a community
     */
    async removeMember(communityId: string, userId: mongoose.Types.ObjectId): Promise<Community | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
        communityId,
        { $pull: { members: userId } },
        { new: true }
        );
    }
}

// Export a singleton instance
export const communityRepository = new CommunityRepository(); 