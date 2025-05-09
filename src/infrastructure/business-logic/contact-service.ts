import { LRUCache } from 'lru-cache';
import { ContactRepository, contactRepository, userRepository } from '../mongodb/data-access';
import mongoose from 'mongoose';
import { Contact, ContactStatus, UpdateContact } from '../mongodb/models/contact';
import { BaseService } from './base-service';
import { normalizePhoneNumber } from '../util.ts/phoneNumber';

export class ContactService extends BaseService<Contact, UpdateContact, ContactRepository> {

    constructor() {
        super(Contact, contactRepository);
        this.cleanCreate = async (item: Contact): Promise<Contact> => {
            item.phone_number = normalizePhoneNumber(item.phone_number);
            return Promise.resolve(item);
        }
        this.cleanUpdate = async (item: UpdateContact): Promise<UpdateContact> => {
            if (item.phone_number) {
                item.phone_number = normalizePhoneNumber(item.phone_number);
            }
            return Promise.resolve(item);
        }
    }
    
    /**
     * Get contact by name
     * @param name - The name of the user to get
     * @returns The contact
     */
    async getContactsByName(communityId: string, name: string): Promise<Contact[]> {
        const contacts = await this.repository.findByName(new mongoose.Types.ObjectId(communityId), name);
        if (contacts.length === 0) {
            throw new Error('No contacts found');
        }
        contacts.forEach(contact => {
            this.updateItemInCache(contact.id, contact);
        });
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
        contacts.forEach(contact => {
            this.updateItemInCache(contact.id, contact);
        });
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
     * Update the contacts phone number 
     * @param contactId - The ID of the contact to update
     * @param phoneNumber - The new phone number
     * @returns The updated contact
     */
    async updateContactPhoneNumber(contactId: string, phoneNumber: string): Promise<Contact> {
        const contact = await contactRepository.updatePhoneNumber(new mongoose.Types.ObjectId(contactId), normalizePhoneNumber(phoneNumber));
        if (!contact) {
            throw new Error('Contact not found');
        }
        this.updateItemInCache(contact.id, contact);
        return contact;
    }
    
    /**
     * Update the contacts name
     * @param contactId - The ID of the contact to update
     * @param name - The new name
     * @returns The updated contact
     */
    async updateContactName(contactId: string, name: { firstName: string, lastName: string }): Promise<Contact> {
        const contact = await contactRepository.updateName(new mongoose.Types.ObjectId(contactId), name);
        if (!contact) {
            throw new Error('Contact not found');
        }
        this.updateItemInCache(contact.id, contact);
        return contact;
    }

    /**
     * Update the contacts image URL
     * @param contactId - The ID of the contact to update
     * @param imageURL - The new image URL
     * @returns The updated contact
     */
    async updateContactImageURL(contactId: string, imageURL?: string): Promise<Contact> {
        const contact = await contactRepository.updateImageURL(new mongoose.Types.ObjectId(contactId), imageURL);
        if (!contact) {
            throw new Error('Contact not found');
        }
        this.updateItemInCache(contact.id, contact);
        return contact;
    }

    /**
     * Update Last Active
     * @param contactId - The ID of the contact to update
     * @returns The updated contact
     */
    async updateLastActive(contactId: string): Promise<Contact> {
        const contact = await contactRepository.updateLastActive(new mongoose.Types.ObjectId(contactId));
        if (!contact) {
            throw new Error('Contact not found');
        }
        this.updateItemInCache(contact.id, contact);
        return contact;
    }

    /**
     * Add a purchase to a contact
     * @param contactId - The ID of the contact to update
     * @param purchaseId - The ID of the purchase to add
     * @returns The updated contact
     */
    async addPurchase(contactId: string, purchaseId: string): Promise<Contact> {
        const contact = await contactRepository.addPurchase(new mongoose.Types.ObjectId(contactId), [new mongoose.Types.ObjectId(purchaseId)]);
        if (!contact) {
            throw new Error('Contact not found');
        }
        this.updateItemInCache(contact.id, contact);
        return contact;
    }
    
    /**
     * Set active status of a contact
     * @param contactId - The ID of the contact to update
     * @param active - The new activity status
     * @returns The updated contact
     */
    async setActive(contactId: string, active: boolean): Promise<Contact> {
        const contact = await contactRepository.setActive(new mongoose.Types.ObjectId(contactId), active);
        if (!contact) {
            throw new Error('Contact not found');
        }
        this.updateItemInCache(contact.id, contact);
        return contact;
    }

    /**
     * Set the status of a contact
     * @param contactId - The ID of the contact to update
     * @param status - The new status
     * @returns The updated contact or null if contact not found
     */
    async setStatus(contactId: string, status: ContactStatus): Promise<Contact | null> {
        const contact = await contactRepository.updateStatus(new mongoose.Types.ObjectId(contactId), status);
        if (!contact) {
            throw new Error('Contact not found');
        }
        this.updateItemInCache(contact.id, contact);
        return contact;
    }
    
}

export const contactService = new ContactService(); 