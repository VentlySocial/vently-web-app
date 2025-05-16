import { ActiveStatus, Community, UpdateCommunity } from '../mongodb/models/community';
import { CommunityRepository, communityRepository } from '../mongodb/data-access/community-repository';
import mongoose from 'mongoose';
import { BaseService, NotFoundError, ValidationError } from './base-service';
import { userRepository } from '../mongodb/data-access/user-repository';
import { User } from '../mongodb/models/user';
import { toMongooseId } from '../utils/mongooseId';
import { isValidCoordinate } from '../utils/longitudeLatitude';

export class CommunityService extends BaseService<Community, UpdateCommunity, CommunityRepository> {

    constructor() {
        super(Community, communityRepository);
        this.cleanCreate = async (communities: Community[]): Promise<Community[]> => {
            //Validate all items first and collect all validation errors
            const errors: ValidationError[] = [];

            const cleanedCommunities = communities.map((community, index) => {

                //Format community Name
                community.name = community.name.trim();

                //Format community Image URL
                community.image_url = community.image_url?.trim() || null;

                //Make sure admins includes owner
                if (!community.admins.includes(community.owner)) {
                    community.admins.push(community.owner);
                }

                //Format community Location
                community.location.address = community.location.address.trim();
                community.location.city = community.location.city.trim();
                community.location.state = community.location.state.trim();
                community.location.zip_code = community.location.zip_code.trim();
                if (!isValidCoordinate(community.location.coordinates.latitude, community.location.coordinates.longitude)) {
                    errors.push(new ValidationError(`Community at index ${index} has invalid coordinates`));
                }

                //Format community Domain
                community.domain.domain = community.domain.domain.trim();
                return community;
            });

            // Fix: Use Promise.all to properly await all async operations
            try {
                await Promise.all(cleanedCommunities.map(async (community, index) => {
                    try {
                        //should catch if an owner doesn't exist since we add the owner to the admins array
                        const missingIds = await userRepository.missingIds(community.admins);
                        if (missingIds.length > 0) {
                            errors.push(new ValidationError(`Community at index ${index} has admins with ids ${missingIds.join(', ')} which are not users`));
                        }
                    } catch (error) {
                        errors.push(new ValidationError(`Failed to validate admins for community ${community._id}: ${error instanceof Error ? error.message : 'Unknown error'}`));
                        }
                    }
                ));
            } catch (error) {
                if (error instanceof Error) {
                    errors.push(new ValidationError(`Failed to validate communities: ${error.message}`));
                } else {
                    errors.push(new ValidationError('Failed to validate communities: Unknown error'));
                }
            }

            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }

            return cleanedCommunities;
        }

        this.cleanUpdate = async (items: UpdateCommunity[]): Promise<UpdateCommunity[]> => {
            const errors: ValidationError[] = [];

            const cleanedUpdateCommunities = items.map(updateCommunity => {
                if (updateCommunity.name) {
                    updateCommunity.name = updateCommunity.name.trim();
                }
                if ('image_url' in updateCommunity) {
                    updateCommunity.image_url = updateCommunity.image_url?.trim() || null;
                }
                if (updateCommunity.location) {
                    if (updateCommunity.location.address) {
                        updateCommunity.location.address = updateCommunity.location.address.trim();
                    }
                    if (updateCommunity.location.city) {
                        updateCommunity.location.city = updateCommunity.location.city.trim();
                    }
                    if (updateCommunity.location.state) {
                        updateCommunity.location.state = updateCommunity.location.state.trim();
                    }
                    if (updateCommunity.location.zip_code) {
                        updateCommunity.location.zip_code = updateCommunity.location.zip_code.trim();
                    }
                    if (updateCommunity.location.coordinates) {
                        if (!isValidCoordinate(updateCommunity.location.coordinates.latitude, updateCommunity.location.coordinates.longitude)) {
                            errors.push(new ValidationError('Community with id ' + updateCommunity._id + ' has invalid coordinates'));
                        }
                    }
                }
                if (updateCommunity.domain) {
                    if (updateCommunity.domain.domain) {
                        updateCommunity.domain.domain = updateCommunity.domain.domain.trim();
                    }
                }
                if (updateCommunity.admins && updateCommunity.admins.length <= 0) {
                    errors.push(new ValidationError('Community with id ' + updateCommunity._id + ' has no admins. Need to have the owner as an admin'));
                }
                return updateCommunity;
            });

            await Promise.all(cleanedUpdateCommunities.map(async (updateCommunity) => {
                if (updateCommunity.owner) {
                    const missingIds = await userRepository.missingIds([updateCommunity.owner]);
                    if (missingIds.length > 0) {
                        errors.push(new ValidationError('Community with id ' + updateCommunity._id + ' sets owner to a User that does not exist'));
                    }
                }
                if (updateCommunity.admins) {
                    //We check that each input has a valid id in our base service
                    const currentupdateCommunity = await communityRepository.findById(updateCommunity._id as mongoose.Types.ObjectId);
                    if (!updateCommunity.admins.includes(currentupdateCommunity!.owner)) {
                        updateCommunity.admins.push(currentupdateCommunity!.owner);
                    }
                    const missingIds = await userRepository.missingIds(updateCommunity.admins);
                    if (missingIds.length > 0) {
                        errors.push(new ValidationError('Community with id ' + updateCommunity._id + ' has admins with ids ' + missingIds.join(', ') + ' which do not exist'));
                    }
                }
            }));

            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }

            return cleanedUpdateCommunities;
        }
    }

    /**
     * Get communities by name
     * @param name - The name of the communities to get
     * @returns The communities found
     */
    async getCommunitiesByName(name: string): Promise<Community[]> {
        const communities = await communityRepository.findByName({}, name);
        return communities;
    }

    /**
     * Get communities by owner
     * @param ownerId - The id of the owner to get communities by
     * @returns The communities found
     */
    async getCommunitiesByOwner(ownerId: string): Promise<Community[]> {
        const communities = await communityRepository.findByOwner(new mongoose.Types.ObjectId(ownerId));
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
            throw new NotFoundError('Community', communityId);
        }
        
        const admins = await userRepository.findByIds(adminIds);
        const foundIds = new Set(admins.map(user => user.id));
        const missingIds = adminIds.filter(id => !foundIds.has(id));
        if (missingIds.length > 0) {
            throw new NotFoundError('User', missingIds.join(', '));
        }

        return admins;
    }

    /**
     * Add a user to a community and make them an admin
     * @param communityId - The id of the community
     * @param userId - The id of the user to add
     * @returns The updated community and user
     */
    async addUsersAsAdmin(communityId: string, userIds: string[]): Promise<{ community: Community, users: User[] }> {
        // Convert IDs once
        const communityObjectId = new mongoose.Types.ObjectId(communityId);
        const userObjectIds = userIds.map(id => new mongoose.Types.ObjectId(id));

        const errors: NotFoundError[] = [];
        const community = await communityRepository.findById(communityObjectId);
        if (!community) {
            errors.push(new NotFoundError('Community', communityId));
        }
        const users = await userRepository.findByIds(userObjectIds);
        const foundIds = new Set(users.map(user => user.id));
        const missingIds = userObjectIds.filter(id => !foundIds.has(id));
        if (missingIds.length > 0) {
            errors.push(new NotFoundError('User', missingIds.join(', ')));
        }
        if (errors.length > 0) {
            const errorMessages = errors.map(e => e.message).join('; ');
            throw new ValidationError(`Validation failed: ${errorMessages}`);
        } else {
            community!.admins.push(...userObjectIds);
            await community!.save();
            const updates = users.map(user => {      
                return {
                    _id: toMongooseId(user.id),  
                    communities: [...user.communities, communityObjectId]
                };
            });
            await userRepository.updateManyById(updates);
        }
        return { community: community!, users: users };
    }

    /**
     * Remove an admin from a community
     * @param communityId - The id of the community to remove the admin from
     * @param adminId - The id of the admin to remove
     * @returns The community with the admin removed
     */
    async removeUsersAsAdmin(communityId: string, userIds: string[]): Promise<{ community: Community, users: User[] }> {
        // Convert IDs once
        const communityObjectId = new mongoose.Types.ObjectId(communityId);
        const userObjectIds = userIds.map(id => new mongoose.Types.ObjectId(id));

        const errors: NotFoundError[] = [];
        const community = await communityRepository.findById(communityObjectId);
        if (!community) {
            errors.push(new NotFoundError('Community', communityId));
        }
        const users = await userRepository.findByIds(userObjectIds);
        const foundIds = new Set(users.map(user => user.id));
        const missingIds = userObjectIds.filter(id => !foundIds.has(id));
        if (missingIds.length > 0) {
            errors.push(new NotFoundError('User', missingIds.join(', ')));
        }

        if (errors.length > 0) {
            const errorMessages = errors.map(e => e.message).join('; ');
            throw new ValidationError(`Validation failed: ${errorMessages}`);
        } else {
            // Ensure owner is always included and convert to proper type
            const ownerArray = [community!.owner];
            community!.admins = Array.from(new Set([...ownerArray, ...community!.admins.filter(id => !foundIds.has(id))]));
            await community!.save();
            const updates = users.map(user => {      
                return {
                    _id: toMongooseId(user.id),  
                    communities: user.communities.filter(id => !foundIds.has(id))
                };
            });
            await userRepository.updateManyById(updates);
        }
        return { community: community!, users: users };
    }



    /**
     * Get communities by user id
     * @param userId - The id of the user to get communities by
     * @returns The communities found
     */
    async getUserCommunities(userId: string): Promise<Community[]> {
        const user = await userRepository.findById(new mongoose.Types.ObjectId(userId));
        if (!user) {
            throw new NotFoundError('User', userId);
        }
        const communities = await communityRepository.find({ _id: { $in: user.communities } });
        return communities;
    }

}

export const communityService = new CommunityService(); 