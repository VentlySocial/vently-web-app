import { LRUCache } from 'lru-cache';
import { contactRepository, userRepository } from '../mongodb/data-access';
import mongoose from 'mongoose';
import { Contact } from '../mongodb/models/contact';

export class ContactService {

    private contactCache = new LRUCache<string, Contact>({
        max: 100000
    });

    //linking phone numbers to all contact ids that have that phone number
    // private phoneNumberCache = new LRUCache<string, string[]>({
    //     max: 100000
    // });

    async createContact(
        userId: string,
        phoneNumber: string,
        firstName: string,
        lastName: string,
        communityIds: string[] = [],
        notes?: string
    ) {
        try {
        // Check if contact with this phone number already exists for this user
        const existingContacts = await contactRepository.findByUserId(new mongoose.Types.ObjectId(userId));
        const isDuplicate = existingContacts.some(contact => contact.phone_number === phoneNumber);
        
        if (isDuplicate) {
            throw new Error('Contact with this phone number already exists');
        }

        // Convert community IDs to ObjectIds
        const communityObjectIds = communityIds.map(id => new mongoose.Types.ObjectId(id));

        // Create new contact
        const contact = await contactRepository.create({
            user: new mongoose.Types.ObjectId(userId),
            phone_number: phoneNumber,
            name: {
            firstName,
            lastName
            },
            communities: communityObjectIds,
            notes,
            date_created: new Date()
        });

        return contact;
        } catch (error) {
        console.error('Error creating contact:', error);
        throw error;
        }
    }

    async getContactById(contactId: string) {
        return contactRepository.findById(contactId);
    }

    async getUserContacts(userId: string) {
        return contactRepository.findByUserId(new mongoose.Types.ObjectId(userId));
    }

    async searchContacts(userId: string, searchTerm: string) {
        // Get all user contacts
        const userContacts = await contactRepository.findByUserId(new mongoose.Types.ObjectId(userId));
        
        // Filter by search term (name or phone)
        if (!searchTerm) return userContacts;
        
        const searchRegex = new RegExp(searchTerm, 'i');
        return userContacts.filter(contact => 
        searchRegex.test(contact.name.firstName) || 
        searchRegex.test(contact.name.lastName) || 
        searchRegex.test(contact.phone_number)
        );
    }

    async updateContact(
        contactId: string,
        updateData: {
        firstName?: string;
        lastName?: string;
        phoneNumber?: string;
        notes?: string;
        }
    ) {
        const formattedData: any = {};
        
        if (updateData.firstName || updateData.lastName) {
        formattedData.name = {};
        if (updateData.firstName) formattedData.name.firstName = updateData.firstName;
        if (updateData.lastName) formattedData.name.lastName = updateData.lastName;
        }
        
        if (updateData.phoneNumber) {
        formattedData.phone_number = updateData.phoneNumber;
        }
        
        if (updateData.notes !== undefined) {
        formattedData.notes = updateData.notes;
        }
        
        return contactRepository.updateById(contactId, formattedData);
    }

    async addContactToCommunity(contactId: string, communityId: string) {
        return contactRepository.addCommunity(contactId, new mongoose.Types.ObjectId(communityId));
    }

    async removeContactFromCommunity(contactId: string, communityId: string) {
        return contactRepository.removeCommunity(contactId, new mongoose.Types.ObjectId(communityId));
    }

    async getContactsByCommunity(communityId: string) {
        return contactRepository.findByCommunity(new mongoose.Types.ObjectId(communityId));
    }

    async deleteContact(contactId: string) {
        return contactRepository.deleteById(contactId);
    }
}

export const contactService = new ContactService(); 