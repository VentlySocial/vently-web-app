import mongoose from 'mongoose';
import { Contact } from '../models/contact';
import { BaseRepository } from './base-repository';

export class ContactRepository extends BaseRepository<Contact> {
    constructor() {
        super(Contact);
    }

    /**
     * Find contacts by user ID
     */
    async findByUserId(userId: mongoose.Types.ObjectId): Promise<Contact[]> {
        await this.ensureConnection();
        return this.model.find({ user: userId });
    }

    /**
     * Find contacts by phone number
     */
    async findByPhoneNumber(phoneNumber: string): Promise<Contact | null> {
        await this.ensureConnection();
        return this.model.findOne({ phone_number: phoneNumber });
    }

    /**
     * Find contacts by name (partial match)
     */
    async findByName(name: string): Promise<Contact[]> {
        await this.ensureConnection();
        const regex = new RegExp(name, 'i');
        return this.model.find({
        $or: [
            { 'name.firstName': { $regex: regex } },
            { 'name.lastName': { $regex: regex } }
        ]
        });
    }

    /**
     * Find contacts by community
     */
    async findByCommunity(communityId: mongoose.Types.ObjectId): Promise<Contact[]> {
        await this.ensureConnection();
        return this.model.find({ communities: communityId });
    }

    /**
     * Add a community to a contact
     */
    async addCommunity(contactId: string, communityId: mongoose.Types.ObjectId): Promise<Contact | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
        contactId,
        { $addToSet: { communities: communityId } },
        { new: true }
        );
    }

    /**
     * Remove a community from a contact
     */
    async removeCommunity(contactId: string, communityId: mongoose.Types.ObjectId): Promise<Contact | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
        contactId,
        { $pull: { communities: communityId } },
        { new: true }
        );
    }
}

// Export a singleton instance
export const contactRepository = new ContactRepository(); 