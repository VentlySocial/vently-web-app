import { LRUCache } from 'lru-cache';
import { Community, UpdateCommunity } from '../mongodb/models/community';
import { CommunityRepository, communityRepository } from '../mongodb/data-access/community-repository';
import { userRepository } from '../mongodb/data-access/user-repository';
import mongoose from 'mongoose';
import { toMongooseId } from '../util.ts/mongooseId';
import { BaseService } from './base-service';

export class CommunityService extends BaseService<Community, UpdateCommunity, CommunityRepository> {

    constructor() {
        super(Community, communityRepository);
    }

    async createCommunity(
        name: string,
        description: string,
        creatorId: string,
        imageId?: string
    ) {
        try {
        // Check if community with this name already exists
        const existingCommunity = await communityRepository.findByName(name);
        if (existingCommunity) {
            throw new Error('Community with this name already exists');
        }

        // Create new community
        const community = await communityRepository.create({
            name,
            description,
            creator: new mongoose.Types.ObjectId(creatorId),
            imageId,
            members: [new mongoose.Types.ObjectId(creatorId)],
            date_created: new Date()
        });

        // Add community to creator's communities
        await userRepository.addCommunity(creatorId, community._id);

        return community;
        } catch (error) {
        console.error('Error creating community:', error);
        throw error;
        }
    }

    async getCommunityDetails(communityId: string) {
        return communityRepository.findById(communityId);
    }

    async updateCommunity(
        communityId: string,
        updateData: {
        name?: string;
        description?: string;
        imageId?: string;
        }
    ) {
        return communityRepository.updateById(communityId, updateData);
    }

    async addMember(communityId: string, userId: string) {
        // Add user to community
        const updatedCommunity = await communityRepository.addMember(
        communityId,
        new mongoose.Types.ObjectId(userId)
        );
        
        // Add community to user
        if (updatedCommunity) {
        await userRepository.addCommunity(userId, updatedCommunity._id);
        }
        
        return updatedCommunity;
    }

    async removeMember(communityId: string, userId: string) {
        // Remove user from community
        const updatedCommunity = await communityRepository.removeMember(
        communityId,
        new mongoose.Types.ObjectId(userId)
        );
        
        // Remove community from user
        if (updatedCommunity) {
        await userRepository.removeCommunity(userId, updatedCommunity._id);
        }
        
        return updatedCommunity;
    }

    async getCommunityMembers(communityId: string) {
        return userRepository.findByCommunity(new mongoose.Types.ObjectId(communityId));
    }

    async getUserCommunities(userId: string) {
        const user = await userRepository.findById(userId);
        if (!user || !user.communities || user.communities.length === 0) {
        return [];
        }
        
        return communityRepository.find({ _id: { $in: user.communities } });
    }

    async deleteCommunity(communityId: string) {
        // Get all members first
        const members = await this.getCommunityMembers(communityId);
        
        // Remove community from all members
        const memberPromises = members.map(member => 
            userRepository.removeCommunity(member.id, new mongoose.Types.ObjectId(communityId))
        );
        
        await Promise.all(memberPromises);
        
        // Delete the community
        return communityRepository.deleteById(communityId);
    }
}

export const communityService = new CommunityService(); 