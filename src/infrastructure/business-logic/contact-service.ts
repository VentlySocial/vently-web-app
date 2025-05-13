import { ContactRepository, contactRepository } from '../mongodb/data-access';
import mongoose from 'mongoose';
import { Contact, ContactStatus, UpdateContact } from '../mongodb/models/contact';
import { BaseService } from './base-service';
import { normalizePhoneNumber } from '../util.ts/phoneNumber';

export class ContactService extends BaseService<Contact, UpdateContact, ContactRepository> {

    constructor() {
        super(Contact, contactRepository);
        this.cleanCreate = async (items: Contact[]): Promise<Contact[]> => {
            items.forEach(item => {
                item.phone_number = normalizePhoneNumber(item.phone_number);
            });
            return Promise.resolve(items);
        }
        this.cleanUpdate = async (items: UpdateContact[]): Promise<UpdateContact[]> => {
            items.forEach(item => {
                if (item.phone_number) {
                    item.phone_number = normalizePhoneNumber(item.phone_number);
                }
            });
            return Promise.resolve(items);
        }
    }
    
    /**
     * Get contact by name
     * @param name - The name of the user to get
     * @returns The contact
     */
    async getContactsByName(communityId: string, name: string): Promise<Contact[]> {
        const contacts = await this.repository.findByName({_id: new mongoose.Types.ObjectId(communityId)}, name);
        if (contacts.length === 0) {
            throw new Error('No contacts found');
        }
        return contacts;
    }

    /**
     * Get user by phone number
     * @param phoneNumber - The phone number of the user to get
     * @returns The user profile
     */
    public async getContactsByPhoneNumber(communityId: string, phoneNumber: string): Promise<Contact[]> {
        const contacts = await this.repository.findByPhoneNumber(new mongoose.Types.ObjectId(communityId), normalizePhoneNumber(phoneNumber));
        if (contacts.length === 0) {
            throw new Error('User not found');
        }
        return contacts;
    }

    /**
     * Get contacts by community
     * @param communityIds - The IDs of the communities to get contacts from
     * @returns The contacts found
     */
    async getContactsByCommunity(communityIds: string[]): Promise<Contact[]> {
        return contactRepository.findByCommunity(communityIds.map(id => new mongoose.Types.ObjectId(id)));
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