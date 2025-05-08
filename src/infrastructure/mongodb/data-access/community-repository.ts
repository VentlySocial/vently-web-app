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
        return this.model.find(
            { $text: { $search: name } },
            { score: { $meta: "textScore" } }
        ).sort({ score: { $meta: "textScore" } });
    }

    /**
     * Find communities by creator
     * @param ownerId - The ID of the creator to find communities by
     * @returns The communities found
     */
    async findByOwner(ownerId: mongoose.Types.ObjectId): Promise<Community[]> {
        await this.ensureConnection();
        return this.model.find({ owner: ownerId });
    }

    /**
     * Find admins of a community
     * @param communityId - The ID of the community to find admins of
     * @returns The admins of the community
     */
    async getAdmins(communityId: mongoose.Types.ObjectId): Promise<mongoose.Types.ObjectId[] | null> {
        await this.ensureConnection();
        const community = await this.model.findById(communityId).select('admins');
        return community?.admins || null;
    }


    //UPDATE OPERATIONS
    /**
     * Update a community's image URL
     * Doubles to remove or update image URL
     * @param communityId - The ID of the community to update
     * @param imageURL - The new image URL
     * @returns The updated community
     */
    async updateImageURL(communityId: mongoose.Types.ObjectId, imageURL?: string): Promise<Community | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            communityId,
            { image_url: imageURL || null },
            { new: true }
        );
    }

    /**
     * Update a community's name
     * @param communityId - The ID of the community to update
     * @param name - The new name
     * @returns The updated community
     */
    async updateName(communityId: mongoose.Types.ObjectId, name: string): Promise<Community | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(communityId, { name }, { new: true });
    }

    /**
     * Update community's owner
     * @param communityId - The ID of the community to update
     * @param ownerId - The new owner
     * @returns The updated community
     */
    async updateOwner(communityId: mongoose.Types.ObjectId, ownerId: mongoose.Types.ObjectId): Promise<Community | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(communityId, { owner: ownerId }, { new: true });
    }

    /**
     * Update location of a community
     * @param communityId - The ID of the community to update
     * @param location - The new location
     * @returns The updated community
     */
    async updateLocation(communityId: mongoose.Types.ObjectId, location: Location): Promise<Community | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(communityId, { location }, { new: true });
    }

    /**
     * Update domain of a community
     * @param communityId - The ID of the community to update
     * @param domain - The new domain
     * @returns The updated community
     */
    async updateDomain(communityId: mongoose.Types.ObjectId, domain: {domain: string, domainType: DomainType}): Promise<Community | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(communityId, { domain }, { new: true });
    }

    /**
     * Add an admin to a community
     * @param communityId - The ID of the community to add the admin to
     * @param adminId - The ID of the admin to add
     * @returns The updated community
     * -should be called in tandem with UserRepository.addCommunity
     */
    async addAdmin(communityId: mongoose.Types.ObjectId, adminId: mongoose.Types.ObjectId): Promise<Community | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            communityId,
            { $addToSet: { admins: adminId } },
            { new: true }
        );
    }
    

    //DELETE OPERATIONS
    /**
     * Remove an admin from a community
     * @param communityId - The ID of the community to remove the admin from
     * @param adminId - The ID of the admin to remove
     * @returns The updated community
     * -should be called in tandem with UserRepository.removeCommunity
     */
    async removeAdmin(communityId: mongoose.Types.ObjectId, adminId: mongoose.Types.ObjectId): Promise<Community | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            communityId,
            { $pull: { admins: adminId } },
            { new: true }
        );
    }

    /**
     * Delete a community
     * @param communityId - The ID of the community to delete
     * @returns The deleted community
     */
    async delete(communityId: mongoose.Types.ObjectId): Promise<Community | null> {
        await this.ensureConnection();
        return this.model.findByIdAndDelete(communityId);
    }
}

// Export a singleton instance
export const communityRepository = new CommunityRepository(); 