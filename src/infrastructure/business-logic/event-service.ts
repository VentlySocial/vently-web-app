import { EventRepository, eventRepository } from '../mongodb/data-access/event-repository';
import mongoose from 'mongoose';
import { UpdateEvent, Event, EventStatus } from '../mongodb/models/event';
import { BaseService } from './base-service';
import { Sale } from '../mongodb/models/sub-models/sale';
import { TicketSale, TicketSaleStatus } from '../mongodb/models/ticket-sale';
import { ticketSaleService } from './ticket-sale-service';
import { TicketTier } from '../mongodb/models/sub-models/ticket-tier';
export class EventService extends BaseService<Event, UpdateEvent, EventRepository> {

    constructor() {
        super(Event, eventRepository);
    }

    //TODO: go over service interactions

    /**
     * Search for events by name
     * @param searchText - The text to search for in name and description
     * @param communityId - The optional ID of the community to search for the event by
     * @returns The event found
     */
    async findByText(searchText: string, communityId?: string) {
        return eventRepository.findByNameOrDescription(searchText, communityId ? new mongoose.Types.ObjectId(communityId) : undefined);
    }

    /**
     * Get all events for a community
     * @param communityId - The ID of the community to get events for
     * @returns The events found
     */
    async getCommunityEvents(communityId: string, sortedByStatus: boolean = false, sortedByDate: boolean = false): Promise<Event[]> {
        return eventRepository.findByCommunity(new mongoose.Types.ObjectId(communityId), sortedByStatus, sortedByDate);
    }

    /**
     * Add Event Ticket Tier
     * @param eventId - The ID of the event to add the ticket tier to
     * @param ticketTier - The new ticket tier for the event
     * @returns The updated event
     */
    async addEventTicketTier(eventId: string, ticketTier: TicketTier): Promise<Event> {
        ticketTier.id = new mongoose.Types.ObjectId().toString();  
        const event = await eventRepository.addTicketTier(new mongoose.Types.ObjectId(eventId), ticketTier);
        if (!event) {
            throw new Error(`Event ${eventId} not found`);
        }
        this.updateItemInCache(eventId, event);
        return event;
    }

    /**
     * Remove Event Ticket Tier
     * @param eventId - The ID of the event to remove the ticket tier from
     * @param ticketTierId - The ID of the ticket tier to remove
     * @returns The updated event
     */
    async removeEventTicketTier(eventId: string, ticketTierId: string): Promise<Event> {
        const event = await eventRepository.removeTicketTier(new mongoose.Types.ObjectId(eventId), ticketTierId);
        if (!event) {
            throw new Error(`Event ${eventId} not found`);
        }
        this.updateItemInCache(eventId, event);
        return event;
    }

    /**
     * Delete Event
     * @param eventId - The ID of the event to delete
     * @returns The deleted event
     */
    async deleteEvent(eventId: string) {
        return eventRepository.deleteById(new mongoose.Types.ObjectId(eventId));
    }
}

export const eventService = new EventService(); 