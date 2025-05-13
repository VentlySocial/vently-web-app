import mongoose from 'mongoose';
import { Event, EventStatus, UpdateEvent } from '../models/event';
import { BaseRepository } from './base-repository';
export class EventRepository extends BaseRepository<Event, UpdateEvent> {
    constructor() {
        super(Event);
    }

    //READ OPERATIONS
    /**
     * Find events by community
     * @param communityId - The ID of the community to find events by
     * @returns The events found
     */
    async findByCommunity(communityId: mongoose.Types.ObjectId): Promise<Event[]> {
        await this.ensureConnection();
        const query = { community: communityId };
        return this.find(query);
    }

    /**
     * Find events by searching name and description
     * @param searchText - The text to search for in name and description
     * @param communityId - The optional ID of the community to find the event by
     * @returns The events found
     */
    async findByNameOrDescription(searchText: string, communityId?: mongoose.Types.ObjectId): Promise<Event[]> {
        await this.ensureConnection();
        
        // Create the base query with regex search on both name and description
        const textSearchQuery = {
            $or: [
                { name: { $regex: searchText, $options: 'i' } },
                { description: { $regex: searchText, $options: 'i' } }
            ]
        };
        
        // Add community filter if provided
        const query = communityId 
            ? { ...textSearchQuery, community: communityId }
            : textSearchQuery;
        
        return this.find(query);
    }

}

// Export a singleton instance
export const eventRepository = new EventRepository(); 