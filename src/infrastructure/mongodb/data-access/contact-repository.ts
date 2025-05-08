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
        return this.model.find({ community_id: communityId, phone_number: phoneNumber });
    }

    /**
     * Find contacts by name (partial match)
     * Results are sorted by relevance (best matches first)
     * @param name - The name to find contacts by
     * @returns The contacts found
     */
    async findByName(communityId: mongoose.Types.ObjectId, name: string): Promise<Contact[]> {
        await this.ensureConnection();
        return this.model.find(
            { community_id: communityId, $text: { $search: name } },
            { score: { $meta: "textScore" } }
        ).sort({ score: { $meta: "textScore" } });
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
        return this.model.find(query, options);
    }

    /**
     * Get all purchases for this contact
     * @param contactId - The ID of the contact to get purchases for
     * @returns The purchases for the contact
     */
    async getPurchases(contactId: mongoose.Types.ObjectId): Promise<mongoose.Types.ObjectId[]> {
        await this.ensureConnection();
        const contact = await this.model.findById(contactId).select('purchases');
        return contact?.purchases || [];
    }


    //UPDATE OPERATIONS
    /**
     * Update a user's image ID
     * Doubles to remove or update image ID 
     * @param contactId - The ID of the contact to update
     * @param imageURL - The new image URL
     * @returns The updated contact
     */
    async updateImageURL(contactId: mongoose.Types.ObjectId, imageURL?: string): Promise<Contact | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            contactId,
            { image_url: imageURL || null },
            { new: true }
        );
    }

    /**
     * Update the contacts phone number
     * @param contactId - The ID of the contact to update
     * @param phoneNumber - The new phone number
     * @returns The updated contact
     */
    async updatePhoneNumber(contactId: mongoose.Types.ObjectId, phoneNumber: string): Promise<Contact | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            contactId,
            { phone_number: phoneNumber },
            { new: true }
        );
    }

    /**
     * Update the contacts name
     */
    async updateName(contactId: mongoose.Types.ObjectId, name: {
        firstName: string;
        lastName: string;
    }): Promise<Contact | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            contactId,
            { name: {
                first_name: name.firstName,
                last_name: name.lastName
            } },
            { new: true }
        );
    }

    /**
     * Update the contacts community
     * @param contactId - The ID of the contact to update
     * @param communityId - The new community ID
     * @returns The updated contact
     */
    async updateCommunity(contactId: mongoose.Types.ObjectId, communityId: mongoose.Types.ObjectId): Promise<Contact | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            contactId,
            { community_id: communityId },
            { new: true }
        );
    }

    /**
     * Add purchases to a contact
     * @param contactId - The ID of the contact to update
     * @param purchaseIds - The new purchase IDs
     * @returns The updated contact
     */
    async addPurchase(contactId: mongoose.Types.ObjectId, purchaseIds: mongoose.Types.ObjectId[]): Promise<Contact | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            contactId,
            { $addToSet: { purchases: { $each: purchaseIds } } },
            { new: true }
        );
    }

    /**
     * Update the contacts last active
     * @param contactId - The ID of the contact to update
     * @returns The updated contact
     * - should be called anytime a contact makes an action or is logged in
     */
    async updateLastActive(contactId: mongoose.Types.ObjectId): Promise<Contact | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            contactId,
            { last_active: new Date() },
            { new: true }
        );
    }

    /**
     * Update the contacts status
     * @param contactId - The ID of the contact to update
     * @param status - The new status
     * @returns The updated contact
     */
    async updateStatus(contactId: mongoose.Types.ObjectId, status: ContactStatus): Promise<Contact | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            contactId,
            { status: status },
            { new: true }
        );
    }
    //DELETE OPERATIONS
    /**
     * Remove a purchase from a contact
     * @param contactId - The ID of the contact to update
     * @param purchaseIds - The purchase IDs to remove
     * @returns The updated contact
     */
    async removePurchase(contactId: mongoose.Types.ObjectId, purchaseIds: mongoose.Types.ObjectId[]): Promise<Contact | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            contactId,
            { $pull: { purchases: { $in: purchaseIds } } },
            { new: true }
        );
    }

    /**
     * Set actvitiy of a contact
     * @param contactId - The ID of the contact to update
     * @param active - The new activity status
     * @returns The updated contact
     */
    async setActive(contactId: mongoose.Types.ObjectId, active: boolean): Promise<Contact | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            contactId,
            { active: active },
            { new: true }
        );
    }
}

// Export a singleton instance
export const contactRepository = new ContactRepository(); 