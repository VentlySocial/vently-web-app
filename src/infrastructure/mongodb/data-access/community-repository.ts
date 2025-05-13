import mongoose from 'mongoose';
import { Community, UpdateCommunity, DomainType } from '../models/community';
import { BaseRepository } from './base-repository';
import { Location } from '../models/sub-models/location';



export class CommunityRepository extends BaseRepository<Community, UpdateCommunity> {
    constructor() {
        super(Community);
    }

    //READ OPERATIONS
    /**
     * Find a community by name
     * @param name - The name of the community to find
     * @returns The community found
     */
    async findByName(name: string): Promise<Community[]> {
        await this.ensureConnection();
        return this.find(
            { $text: { $search: name } },
            { score: { $meta: "textScore" } },
            { sort: { score: { $meta: "textScore" } } }
        );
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
        return community?.admins || null;
    }

}

// Export a singleton instance
export const communityRepository = new CommunityRepository(); 