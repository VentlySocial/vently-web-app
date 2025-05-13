import mongoose from 'mongoose';
import { Contact, ContactStatus, UpdateContact } from '../models/contact';
import { BaseRepository } from './base-repository';

export class ContactRepository extends BaseRepository<Contact, UpdateContact> {
    constructor() {
        super(Contact);
    }

    //READ OPERATIONS
    /**
     * Find contacts by phone number
     * @param phoneNumber - The phone number to find contacts by        
     * @returns The contact found
     */
    async findByPhoneNumber(communityId: mongoose.Types.ObjectId, phoneNumber: string): Promise<Contact[]> {
        await this.ensureConnection();
        return this.find({ community_id: communityId, phone_number: phoneNumber });
    }

    /**
     * Find contacts by community
     * @param communityIds - The IDs of the communities to search for
     * @param sorted - Whether to sort the results by last_active
     * @returns The contacts found
     */
    async findByCommunity(communityIds: mongoose.Types.ObjectId[], sorted: boolean = false): Promise<Contact[]> {
        await this.ensureConnection();
        const query = { community_id: { $in: communityIds } };
        const options = sorted ? { sort: { last_active: -1 } } : {};
        return this.find(query, options);
    }
}

// Export a singleton instance
export const contactRepository = new ContactRepository(); 