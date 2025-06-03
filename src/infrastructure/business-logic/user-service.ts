import { UserRepository, userRepository } from '../mongodb/data-access/user-repository';
import { User, UpdateUser, UserStatus } from '../mongodb/models/user';
import { normalizePhoneNumber } from '../utils/phoneNumber';
import { BaseService, ServiceError, ValidationError } from './base-service';
import { communityService } from './index';
import { Community } from '../mongodb/models/community';
import { communityRepository } from '../mongodb/data-access/community-repository';
import { toMongooseId } from '../utils/mongooseId';

export class UserService extends BaseService<User, UpdateUser, UserRepository> {

    constructor() {
        super(User, userRepository);
        this.cleanCreate = async (createUsers: User[]): Promise<User[]> => {
            // Validate all createUsers first and collect all validation errors
            const errors: ValidationError[] = [];
            
            const cleanedUsers = createUsers.map((createUser, index) => {

                //Validate name
                createUser.name.first_name = createUser.name.first_name?.trim() || "";
                createUser.name.last_name = createUser.name.last_name?.trim() || "";

                //Validate phone number
                if (createUser.phone_number) {
                    try {
                        createUser.phone_number = normalizePhoneNumber(createUser.phone_number);
                    } catch (error) {
                        if (error instanceof Error && error.message === 'Invalid phone number') {
                        errors.push(new ValidationError(`User at index ${index} has an invalid phone number`));
                    } else {
                        throw error;
                        }
                    }
                } else {
                    errors.push(new ValidationError(`User at index ${index} has no phone number`));
                }

                //Validate image url
                createUser.image_url = createUser.image_url?.trim() || null;


                return createUser;
            });

            // Validate existence of referenced mongoDB documents
            try {
                await Promise.all(cleanedUsers.map(async (user, index) => {
                    const missingCommunityIds = await communityRepository.missingIds(user.communities);
                    if (missingCommunityIds.length > 0) {
                        errors.push(new ValidationError(`User at index ${index} has communities with ids ${missingCommunityIds.join(', ')} which do not exist`));
                    }
                }));
            } catch (error) {
                if (error instanceof Error) {
                    errors.push(new ValidationError(`Failed to validate communities: ${error.message}`));
                } else {
                    errors.push(new ValidationError('Failed to validate communities: Unknown error'));
                }
            }
            
            // If any validation errors occurred, throw a combined error
            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }
            
            return cleanedUsers;
        }
        
        this.cleanUpdate = async (updateUsers: UpdateUser[]): Promise<UpdateUser[]> => {
            const errors: ValidationError[] = [];
            const cleanedUpdateUsers = updateUsers.map(updateUser => {
                // If we are updating the name, we want to validate it
                if (updateUser.name) {
                    if (updateUser.name.first_name) {
                        updateUser.name.first_name = updateUser.name.first_name.trim();
                    }
                    if (updateUser.name.last_name) {
                        updateUser.name.last_name = updateUser.name.last_name.trim();
                    }
                }

                // if (updateUser.status) {
                //     if (updateUser.status === UserStatus.INACTIVE) {
                //         updateUser.phone_number = null;
                //     } else if ('phone_number' in updateUser && updateUser.phone_number === null) {
                //         errors.push(new ValidationError(`UpdateUser with id ${updateUser._id} cannot be active without a phone number`));
                //     }
                // } else if ('phone_number' in updateUser && updateUser.phone_number === null) {
                //     errors.push(new ValidationError(`UpdateUser with id ${updateUser._id} cannot be active without a phone number`));
                // }

                

                // If we are updating the phone number, we want to validate it
                if (updateUser.phone_number) {
                    try {
                        updateUser.phone_number = normalizePhoneNumber(updateUser.phone_number);
                    } catch (error) {
                        if (error instanceof Error && error.message === 'Invalid phone number') {
                            errors.push(new ValidationError(`UpdateUser with id ${updateUser._id} has an invalid phone number`));
                        } else {
                            throw error;
                        }
                    }
                }

                // If we are updating the image url, we want to validate it
                if ('image_url' in updateUser) {
                    updateUser.image_url = updateUser.image_url?.trim() || null;
                }

                return updateUser;
            });

            try {
                await Promise.all(cleanedUpdateUsers.map(async (user) => {
                    if (user.communities) {
                        try {
                            const missingCommunityIds = await communityRepository.missingIds(user.communities);
                            if (missingCommunityIds.length > 0) {
                                errors.push(new ValidationError(
                                    `User with id ${user._id} has communities with ids ${missingCommunityIds.join(', ')} which do not exist`
                                ));
                            }
                        } catch (error) {
                            errors.push(new ValidationError(
                                `Failed to validate communities for user ${user._id}: ${error instanceof Error ? error.message : 'Unknown error'}`
                            ));
                        }
                    }
                }));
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
            
            return cleanedUpdateUsers;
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

    // async setUserStatus(userId: string, status: UserStatus): Promise<User> {
    //     const updateUser: UpdateUser = {
    //         _id: toMongooseId(userId),
    //         status: status
    //     }
    //     if (status === UserStatus.INACTIVE) {
    //         updateUser.phone_number = null;
    //     }
    //     const user = await this.updateItems([updateUser]);
    //     return user[0];
    // }

    /**
     * Delete a user
     * @param id - The id of the user to delete
     * @returns The deleted user
     */
    async deleteItem(id: string): Promise<User> {
        throw new ServiceError('Communities cannot be deleted. Change the status instead.');
    }
        
}