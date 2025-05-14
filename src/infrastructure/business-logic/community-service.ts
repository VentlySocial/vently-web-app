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
        this.cleanCreate = async (items: Community[]): Promise<Community[]> => {
            //Validate all items first and collect all validation errors
            const errors: ValidationError[] = [];

            const cleanedCommunities: Community[] = [];
            items.forEach((item, index) => {
                if (!item.name) {
                    errors.push(new ValidationError(`Community at index ${index} has no name`));
                } else {
                    item.name = item.name.trim();
                }
                item.image_url = item.image_url?.trim() || null;
                if (!item.owner) {
                    errors.push(new ValidationError(`Community at index ${index} has no owner`));
                }
                if (item.owner) {
                    if (!item.admins.includes(item.owner)) {
                        item.admins.push(item.owner);
                    }
                } else {
                    errors.push(new ValidationError(`Community at index ${index} has no owner`));
                }
                if (!item.location) {
                    errors.push(new ValidationError(`Community at index ${index} has no location`));
                } else {
                    if (!item.location.address) {
                        errors.push(new ValidationError(`Community at index ${index} has no address`));
                    } else {
                        item.location.address = item.location.address.trim();
                    }
                    if (!item.location.city) {
                        errors.push(new ValidationError(`Community at index ${index} has no city`));
                    } else {
                        item.location.city = item.location.city.trim();
                    }
                    if (!item.location.state) {
                        errors.push(new ValidationError(`Community at index ${index} has no state`));
                    } else {
                        item.location.state = item.location.state.trim();
                    }
                    if (!item.location.zip_code) {
                        errors.push(new ValidationError(`Community at index ${index} has no zip code`));
                    } else {
                        item.location.zip_code = item.location.zip_code.trim();
                    }
                    if (!item.location.coordinates) {
                        errors.push(new ValidationError(`Community at index ${index} has no coordinates`));
                    } else {
                        if (!isValidCoordinate(item.location.coordinates.latitude, item.location.coordinates.longitude)) {
                            errors.push(new ValidationError(`Community at index ${index} has invalid coordinates`));
                        }
                    }
                }
                if (!item.domain) {
                    errors.push(new ValidationError(`Community at index ${index} has no domain`));
                } else {
                    if (!item.domain.domain) {
                        errors.push(new ValidationError(`Community at index ${index} has no domain.domain`));
                    } else {
                        item.domain.domain = item.domain.domain.trim();
                    }
                    if (!item.domain.domain_type) {
                        errors.push(new ValidationError(`Community at index ${index} has no domain.domain_type`));
                    }
                }
                if (!item.activeStatus) {
                    errors.push(new ValidationError(`Community at index ${index} has no active status`));
                }
                cleanedCommunities.push(item);
            });

            // Fix: Use Promise.all to properly await all async operations
            await Promise.all(cleanedCommunities.map(async (community, index) => {
                const missingIds = await userRepository.missingIds(community.admins);
                if (missingIds.length > 0) {
                    errors.push(new ValidationError(`Community at index ${index} has admins with ids ${missingIds.join(', ')} which are not users`));
                }
            }));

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
                    errors.push(new ValidationError('Community with id ' + updateCommunity._id + ' has no admins'));
                }
                if (updateCommunity.activeStatus) {
                    if (!Object.values(ActiveStatus).includes(updateCommunity.activeStatus)) {
                        errors.push(new ValidationError('Community with id ' + updateCommunity._id + ' has an invalid active status'));
                    }
                }
                return updateCommunity;
            }) as UpdateCommunity[];

            await Promise.all(cleanedUpdateCommunities.map(async (updateCommunity) => {
                if (updateCommunity.owner) {
                    const missingIds = await userRepository.missingIds([updateCommunity.owner]);
                    if (missingIds.length > 0) {
                        errors.push(new ValidationError('Community with id ' + updateCommunity._id + ' has owner with ids ' + missingIds.join(', ') + ' which do not exist'));
                    }
                }
                if (updateCommunity.admins) {
                    if (updateCommunity.owner) {
                        updateCommunity.admins.push(updateCommunity.owner);
                    } else {
                        //We check that each input has a valid id in our base service
                        const currentupdateCommunity = await communityRepository.findById(updateCommunity._id as mongoose.Types.ObjectId);
                        if (currentupdateCommunity) {
                            updateCommunity.admins = [currentupdateCommunity.owner, ...updateCommunity.admins];
                        }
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