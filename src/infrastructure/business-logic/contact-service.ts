import { ContactRepository, contactRepository } from '../mongodb/data-access';
import mongoose from 'mongoose';
import { Contact, ContactStatus, UpdateContact } from '../mongodb/models/contact';
import { BaseService, ValidationError } from './base-service';
import { normalizePhoneNumber } from '../utils/phoneNumber';
import { communityRepository } from '../mongodb/data-access/community-repository';
import { ticketSaleRepository } from '../mongodb/data-access/ticket-sale-repository';

export class ContactService extends BaseService<Contact, UpdateContact, ContactRepository> {

    constructor() {
        super(Contact, contactRepository);
        this.cleanCreate = async (createContacts: Contact[]): Promise<Contact[]> => {

            const errors: ValidationError[] = [];
            
            const cleanedContacts = createContacts.map((createContact, index) => {

                //Validate name
                createContact.name.first_name = createContact.name.first_name?.trim() || "";
                createContact.name.last_name = createContact.name.last_name?.trim() || "";

                //Validate phone number
                if (!createContact.phone_number) {
                    errors.push(new ValidationError(`User at index ${index} has no phone number`));
                } else {
                    try {
                        createContact.phone_number = normalizePhoneNumber(createContact.phone_number);
                    } catch (error) {
                        if (error instanceof Error && error.message === 'Invalid phone number') {
                            errors.push(new ValidationError(`User at index ${index} has an invalid phone number`));
                        } else {
                            throw error;
                        }
                    }
                }

                //Validate image url
                createContact.image_url = createContact.image_url?.trim() || null;

                //Validate is assigned
                if (!createContact.community_id) {
                    errors.push(new ValidationError(`User at index ${index} has no associated community id`));
                }

                //We want to remove date_created from the contact object, since it is assigned automatically by MongoDB
                if ('date_created' in createContact) {
                    const { date_created, ...contactWithoutDateCreated } = createContact;
                    Object.assign(createContact, contactWithoutDateCreated);
                }

                //We want to remove last_active from the contact object, since it is assigned automatically by MongoDB
                if ('last_active' in createContact) {
                    const { last_active, ...contactWithoutLastActive } = createContact;
                    Object.assign(createContact, contactWithoutLastActive);
                }

                //Validate status
                if (!createContact.status) {
                    errors.push(new ValidationError(`User at index ${index} has no status`));
                } else {
                    if (!Object.values(ContactStatus).includes(createContact.status)) {
                        errors.push(new ValidationError(`User at index ${index} has an invalid status`));
                    }
                }
                return createContact;
            });

            // Validate existence of referenced mongoDB documents
            try {
                await Promise.all(cleanedContacts.map(async (cleanCreateContact, index) => {
                    //Check if the input mongoose.Types.ObjectId exists in the database
                    try {
                    const missingCommunityIds = await communityRepository.missingIds([cleanCreateContact.community_id]);
                    if (missingCommunityIds.length > 0) {
                        errors.push(new ValidationError(`Contact at index ${index} has an invalid community ids of ${missingCommunityIds.join(', ')}`));
                    }
                } catch (error) {
                    errors.push(new ValidationError(`Failed to validate communities for contact ${cleanCreateContact._id}: ${error instanceof Error ? error.message : 'Unknown error'}`));
                }
                if (cleanCreateContact.purchases) {
                    try {
                        const missingSalesIds = await ticketSaleRepository.missingIds(cleanCreateContact.purchases);
                        if (missingSalesIds.length > 0) {
                            errors.push(new ValidationError(`Contact at index ${index} has an invalid sales ids of ${missingSalesIds.join(', ')}`));
                        }
                    } catch (error) {
                        errors.push(new ValidationError(`Failed to validate sales for contact ${cleanCreateContact._id}: ${error instanceof Error ? error.message : 'Unknown error'}`));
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
            
            return cleanedContacts;
        }

        this.cleanUpdate = async (updateContacts: UpdateContact[]): Promise<UpdateContact[]> => {    
            const errors: ValidationError[] = [];
            const cleanedUpdateContacts = updateContacts.map(updateContact => {
                if (updateContact.phone_number) {
                    try {
                        updateContact.phone_number = normalizePhoneNumber(updateContact.phone_number);
                    } catch (error) {
                        if (error instanceof Error && error.message === 'Invalid phone number') {
                            errors.push(new ValidationError('UpdateContact with id ' + updateContact._id + ' has an invalid phone number'));
                        } else {
                            throw error;
                        }
                    }
                }
                if (updateContact.name) {
                    if (updateContact.name.first_name) {
                        updateContact.name.first_name = updateContact.name.first_name.trim();
                    }
                    if (updateContact.name.last_name) {
                        updateContact.name.last_name = updateContact.name.last_name.trim();
                    }
                }
                if ('image_url' in updateContact) {
                    updateContact.image_url = updateContact.image_url?.trim() || null;
                }
                if (updateContact.status) {
                    if (!Object.values(ContactStatus).includes(updateContact.status)) {
                        errors.push(new ValidationError('User with id ' + updateContact._id + ' has an invalid status'));
                    }
                }
                return updateContact;
            });

            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }

            return Promise.resolve(cleanedUpdateContacts);
        }
    }
    
    /**
     * Get contact by name
     * @param name - The name of the user to get
     * @returns The contact
     */
    async getContactsByName(communityId: string, name: string): Promise<Contact[]> {
        const contacts = await this.repository.findByName({_id: new mongoose.Types.ObjectId(communityId)}, name);
        return contacts;
    }

    /**
     * Get user by phone number
     * @param phoneNumber - The phone number of the user to get
     * @returns The user profile
     */
    public async getContactsByPhoneNumber(communityId: string, phoneNumber: string): Promise<Contact[]> {
        const contacts = await this.repository.findByPhoneNumber(new mongoose.Types.ObjectId(communityId), normalizePhoneNumber(phoneNumber));
        return contacts;
    }

    /**
     * Get contacts by community
     * @param communityIds - The IDs of the communities to get contacts from
     * @returns The contacts found
     */
    async getContactsByCommunity(communityIds: string[]): Promise<Contact[]> {
        const contacts = await contactRepository.findByCommunity(communityIds.map(id => new mongoose.Types.ObjectId(id)));
        return contacts;
    }

    /**
     * Add a purchase to a contact
     * @param contactId - The ID of the contact to update
     * @param purchaseId - The ID of the purchase to add
     * @returns The updated contact
     */
    async addPurchase(contactId: string, purchaseIds: string[]): Promise<Contact> {
        const contact = await contactRepository.findById(new mongoose.Types.ObjectId(contactId));
        if (!contact) {
            throw new Error('Contact not found');
        }
        contact.purchases.push(...purchaseIds.map(id => new mongoose.Types.ObjectId(id)));
        await contact.save();
        return contact;
    }
    
}

export const contactService = new ContactService(); 