import mongoose from 'mongoose';
import { Community, UpdateCommunity } from '../models/community';
import { BaseRepository } from './base-repository';



export class CommunityRepository extends BaseRepository<Community, UpdateCommunity> {
    constructor() {
        super(Community);
    }

    /**
     * Find communities by creator
     * @param ownerId - The ID of the creator to find communities by
     * @returns The communities found
     */
    async findByOwner(ownerId: mongoose.Types.ObjectId): Promise<Community[]> {
        await this.ensureConnection();
        return this.find({ owner: ownerId });
    }

    /**
     * Find admins of a community
     * @param communityId - The ID of the community to find admins of
     * @returns The admins of the community
     */
    async getAdmins(communityId: mongoose.Types.ObjectId): Promise<mongoose.Types.ObjectId[] | null> {
        await this.ensureConnection();
        const community = await this.findById(communityId);
        if (!community) return null;
        return community.admins;
    }

}

// Export a singleton instance
export const communityRepository = new CommunityRepository(); 