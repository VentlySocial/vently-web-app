import { LRUCache } from 'lru-cache';
import { Community, UpdateCommunity } from '../mongodb/models/community';
import { communityRepository } from '../mongodb/data-access/community-repository';
import { userRepository } from '../mongodb/data-access/user-repository';
import mongoose from 'mongoose';
import { toMongooseId } from '../util.ts/mongooseId';
import { User } from '../mongodb/models/user';

export class CommunityService {

    /**
     * Cache for communities
     * functions should be called within methods anytime a community is updated or retrieved
     * README: cache should be updated anytime a community is updated, made, retrieved from db
     * cache can be read from anytime we just want to read data
     */
    private communityCache = new LRUCache<string, Community>({
        max: 100000
    });

    public async getCommunityFromCache(communityId: string) {
        if (this.communityCache.has(communityId)) {
            return this.communityCache.get(communityId);
        } else {
            const community = await communityRepository.findById(toMongooseId(communityId));
            if (community) {
                this.communityCache.set(communityId, community);
                return community;
            }
            throw new Error('Community not found');
        }
    }

    public async getCommuntiesFromCache(communityIds: string[]) {
        // Get all users from cache in one pass
        const { communities, missingIds } = communityIds.reduce((acc, communityId) => {
            const community = this.communityCache.get(communityId);
            if (community) {
                acc.communities.push(community);
            } else {
                acc.missingIds.push(communityId);
            }
            return acc;
        }, { communities: [] as Community[], missingIds: [] as string[] });

        // If we have missing users, fetch them from DB
        if (missingIds.length > 0) {
            const communitiesFromDb = await communityRepository.findByIds(missingIds.map(toMongooseId));
            
            // Update cache and add to users array
            communitiesFromDb.forEach(community => {
                this.communityCache.set(community.id, community);
                communities.push(community);
            });
        }

        // Calculate non-existent users by comparing original IDs with found users
        const foundIds = new Set(communities.map(community => community.id));
        const nonExistentCommunities = communityIds.filter(id => !foundIds.has(id));

        return { communities, nonExistentCommunities };
    }

    public updateCommunityInCache(communityId: string, community: Community) {
        this.communityCache.set(communityId, community);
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