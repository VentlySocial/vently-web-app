import mongoose from 'mongoose';
import { Event, EventStatus, UpdateEvent } from '../models/event';
import { BaseRepository } from './base-repository';
import { TicketTier } from '../models/sub-models/ticket-tier';
import { Sale } from '../models/sub-models/sale';
import { TicketSaleStatus } from '../models/ticket-sale';
export class EventRepository extends BaseRepository<Event, UpdateEvent> {
    constructor() {
        super(Event);
    }

    //READ OPERATIONS

        /**
     * Find events by community
     * @param communityId - The ID of the community to find events by
     * @param sortedByStatus - Whether to sort the events by status
     * @param sortedByDate - Whether to sort the events by date
     * @returns The events found
     */
    async findByCommunity(communityId: mongoose.Types.ObjectId, sortedByStatus: boolean = false, sortedByDate: boolean = false): Promise<Event[]> {
        await this.ensureConnection();
        const query = { community: communityId };
        let options = {};
        if (sortedByStatus) {
            if (sortedByDate) {
                options = { sort: { status: 1, "event_times.start_date": 1 } };
            } else {
                options = { sort: { status: 1 } };
            }
        } else if (sortedByDate) {
            options = { sort: { "event_times.start_date": 1 } };
        }
        return this.model.find(query, options);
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
        
        return this.model.find(query);
    }

    /**
     * Find upcoming events
     * @param limit - The number of events to return
     * @returns The events found
     */
    async findCommunityUpcoming(communityId: mongoose.Types.ObjectId, limit: number = 10): Promise<Event[]> {
        await this.ensureConnection();
        const now = new Date();
        return this.model.find({ community: communityId, status: { $eq: EventStatus.PUBLISHED}, "event_times.end_date": { $gte: now } })
        .sort({ "event_times.start_date": 1 })
        .limit(limit);
    }

    /**
     * Find past events
     * @param communityId - The ID of the community to find past events by
     * @param limit - The number of events to return
     * @returns The events found
     */
    async findCommunityPast(communityId: mongoose.Types.ObjectId, limit: number = 10): Promise<Event[]> {
        await this.ensureConnection();
        const now = new Date();
        return this.model.find({ community: communityId, status: { $eq: EventStatus.PUBLISHED}, "event_times.end_date": { $lt: now } })
        .sort({ "event_times.start_date": 1 })
        .limit(limit);
    }

    /**
     * Find by community and status
     * @param communityId - The ID of the community to find events by
     * @param status - The status of the events to find
     * @returns The events found
     */
    async findByCommunityAndStatus(communityId: mongoose.Types.ObjectId, status: EventStatus): Promise<Event[]> {
        await this.ensureConnection();
        return this.model.find({ community: communityId, status: status });
    }

    /**
     * Get Sales for an event
     * @param eventId - The ID of the event to get sales for
     * @param sortedBySaleStatus - Whether to sort the sales by sale status
     * @returns The sales found
     */
    async getSales(eventId: mongoose.Types.ObjectId, sortedBySaleStatus: boolean = false): Promise<Sale[]> {
        await this.ensureConnection();
        const event = await this.model.findById(eventId);
        const sales = event?.sales || [];
        if (sortedBySaleStatus) {
            return sales.sort((a, b) => a.status.localeCompare(b.status));
        }
        return sales;
    }

    //UPDATE OPERATIONS

    /**
     * Update a name for an event   
     * @param eventId - The ID of the event to update
     * @param name - The new name for the event
     * @returns The updated event
     */
    async updateName(eventId: mongoose.Types.ObjectId, name: string): Promise<Event | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(eventId, { $set: { name: name } }, { new: true });
    }

    /**
     * Update a user's image ID
     * Doubles to remove or update image ID 
     * @param contactId - The ID of the contact to update
     * @param imageURL - The new image URL
     * @returns The updated contact
     */

    async updateImageURL(contactId: string, imageURL?: string): Promise<Event | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
            contactId,
            { image_url: imageURL || null },
            { new: true }
        );
    }

    /**
     * Update a description for an event    
     * @param eventId - The ID of the event to update
     * @param description - The new description for the event
     * @returns The updated event
     */
    async updateDescription(eventId: mongoose.Types.ObjectId, description: string): Promise<Event | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(eventId, { $set: { description: description } }, { new: true });
    }

    /**
     * Update event_times for an event
     * @param eventId - The ID of the event to update
     * @param eventTimes - The new event times for the event
     * @returns The updated event
     */
    async updateEventTimes(eventId: mongoose.Types.ObjectId, eventTimes: {
        start_date: Date;
        end_date: Date;
        timezone: string;
    }): Promise<Event | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(eventId, { $set: { "event_times": eventTimes } }, { new: true });
    }    
    
    /**
    * Update a status for an event
    * @param eventId - The ID of the event to update
    * @param status - The new status for the event
    * @returns The updated event
    */
    async updateStatus(eventId: mongoose.Types.ObjectId, status: EventStatus): Promise<Event | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(eventId, { $set: { status: status } }, { new: true });
    }

    /**
     * Update a location for an event
     * @param eventId - The ID of the event to update
     * @param location - The new location for the event
     * @returns The updated event
     */
    async updateLocation(eventId: mongoose.Types.ObjectId, location: Location): Promise<Event | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(eventId, { $set: { location: location } }, { new: true });
    }
    
    /**
     * Update a ticket tier for an event
     * @param eventId - The ID of the event to update
     * @param ticketTierId - The ID of the ticket tier to update
     * @param ticketTier - The ticket tier to update
     * @returns The updated event
     */
    async updateTicketTier(eventId: mongoose.Types.ObjectId, ticketTierId: string, ticketTier: TicketTier): Promise<Event | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(eventId, { $set: { "ticket_tiers.$[tier]": ticketTier } }, { arrayFilters: [{ "tier.id": ticketTierId }], new: true });
    }

    /**
     * Add a ticket tier to an event
     * @param eventId - The ID of the event to add the ticket tier to
     * @param ticketTier - The ticket tier to add
     * @returns The updated event
     */
    async addTicketTier(eventId: mongoose.Types.ObjectId, ticketTier: TicketTier): Promise<Event | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(eventId, { $push: { ticket_tiers: ticketTier } }, { new: true });
    }

    /**
     * Remove a ticket tier from an event   
     * @param eventId - The ID of the event to remove the ticket tier from
     * @param ticketTierId - The ID of the ticket tier to remove
     * @returns The updated event
     */
    async removeTicketTier(eventId: mongoose.Types.ObjectId, ticketTierId: string): Promise<Event | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(eventId, { $pull: { ticket_tiers: { id: ticketTierId } } }, { new: true });
    }

    /**
     * Add a sale to an event
     * @param eventId - The ID of the event to add the sale to
     * @param sale - The sale to add
     * @returns The updated event
     */
    async addSale(eventId: mongoose.Types.ObjectId, sale: Sale): Promise<Event | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(eventId, { $push: { sales: sale } }, { new: true });
    }

    /**
     * Change status of a sale
     * @param eventId - The ID of the event to change the sale status of
     * @param saleId - The ID of the sale to change the status of
     * @param status - The new status for the sale
     * @returns The updated event
     * -note potentially this should not be used to keep data, but it may be used when a sale is refunded
     */
    async changeSaleStatus(eventId: mongoose.Types.ObjectId, saleId: mongoose.Types.ObjectId, status: TicketSaleStatus): Promise<Event | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(eventId, { $set: { "sales.$[sale].status": status } }, { arrayFilters: [{ "sale.ticket_sale_id": saleId }], new: true });
    }
}

// Export a singleton instance
export const eventRepository = new EventRepository(); 