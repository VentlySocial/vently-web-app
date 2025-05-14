import { UserRepository, userRepository } from '../mongodb/data-access/user-repository';
import { User, UpdateUser } from '@/infrastructure/mongodb/models/user';
import { normalizePhoneNumber } from '../utils/phoneNumber';
import { BaseService, ValidationError } from './base-service';
import { communityService } from './community-service';
import { Community } from '../mongodb/models/community';
import { communityRepository } from '../mongodb/data-access/community-repository';

export class UserService extends BaseService<User, UpdateUser, UserRepository> {

    constructor() {
        super(User, userRepository);
        this.cleanCreate = async (createUsers: User[]): Promise<User[]> => {
            // Validate all createUsers first and collect all validation errors
            const errors: ValidationError[] = [];
            
            const cleanedUsers: User[] = [];
            createUsers.forEach((createUser, index) => {
                if (!createUser.name) {
                    errors.push(new ValidationError(`User at index ${index} has no name`));
                }
                if (createUser.name) {
                    if (!createUser.name.first_name) {
                        errors.push(new ValidationError(`User at index ${index} has no first name`));
                    } else {
                        createUser.name.first_name = createUser.name.first_name.trim();
                    }
                    if (!createUser.name.last_name) {
                        errors.push(new ValidationError(`User at index ${index} has no last name`));
                    } else {
                        createUser.name.last_name = createUser.name.last_name.trim();
                    }
                } else {
                    errors.push(new ValidationError(`User at index ${index} has no name`));
                }
                if (!createUser.phone_number) {
                    errors.push(new ValidationError(`User at index ${index} has no phone number`));
                } else {
                    try {
                        createUser.phone_number = normalizePhoneNumber(createUser.phone_number);
                    } catch (error) {
                        if (error instanceof Error && error.message === 'Invalid phone number') {
                            errors.push(new ValidationError(`User at index ${index} has an invalid phone number`));
                        } else {
                            throw error;
                        }
                    }
                }
                createUser.image_url = createUser.image_url?.trim() || null;
                if (!createUser.communities || createUser.communities.length < 1) {
                    errors.push(new ValidationError(`User at index ${index} has no communities`));
                }
                cleanedUsers.push(createUser);
            });

            // Check for missing community IDs
            await Promise.all(cleanedUsers.map(async (user, index) => {
                const missingCommunityIds = await communityRepository.missingIds(user.communities);
                if (missingCommunityIds.length > 0) {
                    errors.push(new ValidationError(`User at index ${index} has communities with ids ${missingCommunityIds.join(', ')} which do not exist`));
                }
            }));
            
            // If any validation errors occurred, throw a combined error
            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }
            
            return Promise.resolve(cleanedUsers);
        }
        this.cleanUpdate = async (updateUsers: UpdateUser[]): Promise<UpdateUser[]> => {
            const errors: ValidationError[] = [];
            const cleanedUpdateUsers = updateUsers.map(updateUser => {
                if (updateUser.name) {
                    if (updateUser.name.first_name) {
                        updateUser.name.first_name = updateUser.name.first_name.trim();
                    }
                    if (updateUser.name.last_name) {
                        updateUser.name.last_name = updateUser.name.last_name.trim();
                    }
                }
                if (updateUser.phone_number) {
                    try {
                        updateUser.phone_number = normalizePhoneNumber(updateUser.phone_number);
                    } catch (error) {
                        if (error instanceof Error && error.message === 'Invalid phone number') {
                            errors.push(new ValidationError('UpdateUser with id ' + updateUser._id + ' has an invalid phone number'));
                        } else {
                            throw error;
                        }
                    }
                }
                if ('image_url' in updateUser) {
                    updateUser.image_url = updateUser.image_url?.trim() || null;
                }
                if (updateUser.communities) {
                    if (updateUser.communities.length < 1) {
                        throw new ValidationError('User with id ' + updateUser._id + ' has no communities');
                    }
                }
                return updateUser;
            }); // Remove invalid updateUsers

            await Promise.all(cleanedUpdateUsers.map(async (user) => {
                if (user.communities) {
                    const missingCommunityIds = await communityRepository.missingIds(user.communities);
                    if (missingCommunityIds.length > 0) {
                        errors.push(new ValidationError('User with id ' + user._id + ' has communities with ids ' + missingCommunityIds.join(', ') + ' which do not exist'));
                    }
                }
            }));

            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }
            
            return Promise.resolve(cleanedUpdateUsers);
        }
    }

    /**
     * Get user by phone number
     * @param phoneNumber - The phone number of the user to get
     * @returns The user profile
     */
    public async getUsersByPhoneNumber(phoneNumber: string): Promise<User[]> {
        const users = await this.repository.findByPhoneNumber(normalizePhoneNumber(phoneNumber));
        return users;
    }
    
    /**
     * Add user to community    
     * @param userId - The id of the user to add
     * @param communityId - The id of the community to add the user to
     * @returns The updated user
     * TODO: add call to community service to update community's admin lis or call this function in community service
     */
    async addUsersToCommunity(userIds: string[], communityId: string): Promise<{community: Community, users: User[]}> {
        const result = await communityService.addUsersAsAdmin(communityId, userIds);
        return result;
    }

    /**
     * Add user to community
     * @param userId - The id of the user to add
     * @param communityId - The id of the community to add the user to
     * @returns The updated user
     */
    async removeUsersFromCommunity(userIds: string[], communityId: string): Promise<{community: Community, users: User[]}> {
        const result = await communityService.removeUsersAsAdmin(communityId, userIds);
        return result;
    }

}

export const userService = new UserService();