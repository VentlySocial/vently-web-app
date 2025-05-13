import { Community, UpdateCommunity } from '../mongodb/models/community';
import { CommunityRepository, communityRepository } from '../mongodb/data-access/community-repository';
import mongoose from 'mongoose';
import { BaseService } from './base-service';
import { userRepository } from '../mongodb/data-access/user-repository';
import { User } from '../mongodb/models/user';

export class CommunityService extends BaseService<Community, UpdateCommunity, CommunityRepository> {

    constructor() {
        super(Community, communityRepository);
    }

    /**
     * Get communities by name
     * @param name - The name of the communities to get
     * @returns The communities found
     */
    async getCommunitiesByName(name: string): Promise<Community[]> {
        const communities = await communityRepository.findByName({}, name);
        if (communities.length === 0) {
            throw new Error('No communities found');
        }
        return communities;
    }

    /**
     * Get communities by owner
     * @param ownerId - The id of the owner to get communities by
     * @returns The communities found
     */
    async getCommunitiesByOwner(ownerId: string): Promise<Community[]> {
        const communities = await communityRepository.findByOwner(new mongoose.Types.ObjectId(ownerId));
        if (communities.length === 0) {
            throw new Error('No communities found');
        }
        return communities;
    }
    

    /**
     * Get admins of a community
     * @param communityId - The id of the community to get admins of
     * @returns The admins of the community
     */
    async getCommunityAdmins(communityId: string): Promise<User[]> {
        const adminIds = await communityRepository.getAdmins(new mongoose.Types.ObjectId(communityId));
        if (!adminIds) {
            throw new Error('Community not found');
        }
        const admins = await userRepository.findByIds(adminIds);
        return admins;
    }

    /**
     * Add a user to a community and make them an admin
     * @param communityId - The id of the community
     * @param userId - The id of the user to add
     * @returns The updated community and user
     */
    async addUserAsAdmin(communityId: string, userId: string): Promise<{ community: Community, user: User }> {
        // Convert IDs once
        const communityObjectId = new mongoose.Types.ObjectId(communityId);
        const userObjectId = new mongoose.Types.ObjectId(userId);

        // Use Promise.all to run both operations concurrently
        const [updatedCommunity, updatedUser] = await Promise.all([
            communityRepository.addAdmin(communityObjectId, userObjectId),
            userRepository.addCommunity(userObjectId, communityObjectId)
        ]);

        let errorString = '';
        let addBack = 0;

        if (!updatedCommunity) {
            errorString += 'Community not found';
            addBack += 1;
        }
        if (!updatedUser) {
            errorString += 'User not found';
            addBack += 2;
        }

        if (errorString) {
            if (addBack === 1) {
                await userRepository.removeCommunity(userObjectId, communityObjectId);
            } else if (addBack === 2) {
                await communityRepository.removeAdmin(communityObjectId, userObjectId);
            } else {
                await communityRepository.removeAdmin(communityObjectId, userObjectId);
                await userRepository.removeCommunity(userObjectId, communityObjectId);
            }
            throw new Error(errorString);
        } else {
            // Update caches
            this.updateItemInCache(communityId, updatedCommunity!);
            // Note: We can't update user cache here as we don't have access to userService
            // The userService will handle its own cache update

            return { community: updatedCommunity!, user: updatedUser! };
        }
    }

    /**
     * Remove an admin from a community
     * @param communityId - The id of the community to remove the admin from
     * @param adminId - The id of the admin to remove
     * @returns The community with the admin removed
     */
    async removeUserAsAdmin(communityId: string, userId: string): Promise<{ community: Community, user: User }> {
        // Convert IDs once
        const communityObjectId = new mongoose.Types.ObjectId(communityId);
        const userObjectId = new mongoose.Types.ObjectId(userId);

        // Use Promise.all to run both operations concurrently
        const [updatedCommunity, updatedUser] = await Promise.all([
            communityRepository.removeAdmin(communityObjectId, userObjectId),
            userRepository.removeCommunity(userObjectId, communityObjectId)
        ]);

        let errorString = '';
        let addBack = 0;

        if (!updatedCommunity) {
            errorString += 'Community not found';
            addBack += 1;
        }
        if (!updatedUser) {
            errorString += 'User not found';
            addBack += 2;
        }

        if (errorString) {
            if (addBack === 1) {
                await userRepository.addCommunity(userObjectId, communityObjectId);
            } else if (addBack === 2) {
                await communityRepository.addAdmin(communityObjectId, userObjectId);
            } else {
                await communityRepository.addAdmin(communityObjectId, userObjectId);
                await userRepository.addCommunity(userObjectId, communityObjectId);
            }
            throw new Error(errorString);
        } else {
            // Update caches
            this.updateItemInCache(communityId, updatedCommunity!);
            // Note: We can't update user cache here as we don't have access to userService
            // The userService will handle its own cache update

            return { community: updatedCommunity!, user: updatedUser! };
        }
    }



    /**
     * Get communities by user id
     * @param userId - The id of the user to get communities by
     * @returns The communities found
     */
    async getUserCommunities(userId: string): Promise<Community[]> {
        const user = await userRepository.findById(new mongoose.Types.ObjectId(userId));
        if (!user) {
            throw new Error('User not found');
        }
        const communities = await communityRepository.find({ _id: { $in: user.communities } });
        return communities;
    }

}

export const communityService = new CommunityService(); 