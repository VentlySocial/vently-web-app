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
     * Get upcoming events for a community
     * @param communityId - The ID of the community to get upcoming events for
     * @param limit - The number of events to return
     * @returns The upcoming events found
     */
    async getCommunityUpcomingEvents(communityId: string, limit: number = 10): Promise<Event[]> {
        return eventRepository.findCommunityUpcoming(new mongoose.Types.ObjectId(communityId), limit);
    }

    /**
     * Get past events for a community
     * @param communityId - The ID of the community to get past events for
     * @param limit - The number of events to return
     * @returns The past events found
     */
    async getCommunityPastEvents(communityId: string, limit: number = 10): Promise<Event[]> {
        return eventRepository.findCommunityPast(new mongoose.Types.ObjectId(communityId), limit);
    }

    /**
     * Get events for a community by status
     * @param communityId - The ID of the community to get events for
     * @param status - The status of the events to get
     * @returns The events found
     */
    async getCommunityEventsByStatus(communityId: string, status: EventStatus): Promise<Event[]> {
        return eventRepository.findByCommunityAndStatus(new mongoose.Types.ObjectId(communityId), status);
    }

    /**
     * Get sales for an event
     * @param eventId - The ID of the event to get sales for
     * @param sortedBySaleStatus - Whether to sort the sales by sale status
     * @returns The sales found
     */
    async getEventSales(eventId: string, sortedBySaleStatus: boolean = false, getTicketSales: boolean = false): Promise<TicketSale[] | Sale[]> {
        const sales = await eventRepository.getSales(new mongoose.Types.ObjectId(eventId), sortedBySaleStatus);
        if (getTicketSales) {
            return ticketSaleService.getItemsByIds(sales.map(sale => sale.ticket_sale_id.toString()));
        }
        return sales;
    }

    /**
     * Update Event Name
     * @param eventId - The ID of the event to update
     * @param name - The new name for the event
     * @returns The updated event
     */
    async updateEventName(eventId: string, name: string): Promise<Event> {
        const event = await eventRepository.updateName(new mongoose.Types.ObjectId(eventId), name);
        if (!event) {
            throw new Error(`Event ${eventId} not found`);
        }
        this.updateItemInCache(eventId, event);
        return event;
    }

    /**
     * Update Event Image
     * @param eventId - The ID of the event to update
     * @param imageURL - The new image URL for the event
     * @returns The updated event
     */
    async updateEventImage(eventId: string, imageURL: string): Promise<Event> {
        const event = await eventRepository.updateImageURL(eventId, imageURL);
        if (!event) {
            throw new Error(`Event ${eventId} not found`);
        }
        this.updateItemInCache(eventId, event);
        return event;
    }

    /**
     * Update Event Description
     * @param eventId - The ID of the event to update
     * @param description - The new description for the event
     * @returns The updated event
     */
    async updateEventDescription(eventId: string, description: string): Promise<Event> {
        const event = await eventRepository.updateDescription(new mongoose.Types.ObjectId(eventId), description);
        if (!event) {
            throw new Error(`Event ${eventId} not found`);
        }
        this.updateItemInCache(eventId, event);
        return event;
    }

    /**
     * Update Event Times
     * @param eventId - The ID of the event to update
     * @param eventTimes - The new times for the event
     * @returns The updated event
     */
    async updateEventTimes(eventId: string, eventTimes: {
        start_date: Date;
        end_date: Date;
        timezone: string;
    }): Promise<Event> {
        const event = await eventRepository.updateEventTimes(new mongoose.Types.ObjectId(eventId), eventTimes);
        if (!event) {
            throw new Error(`Event ${eventId} not found`);
        }
        this.updateItemInCache(eventId, event);
        return event;
    }

    /**
     * Update Event Status
     * @param eventId - The ID of the event to update
     * @param status - The new status for the event
     * @returns The updated event
     */
    async updateEventStatus(eventId: string, status: EventStatus): Promise<Event> {
        const event = await eventRepository.updateStatus(new mongoose.Types.ObjectId(eventId), status);
        if (!event) {
            throw new Error(`Event ${eventId} not found`);
        }
        this.updateItemInCache(eventId, event);
        return event;
    }

    /**
     * Update Event Location
     * @param eventId - The ID of the event to update
     * @param location - The new location for the event
     * @returns The updated event
     */
    async updateEventLocation(eventId: string, location: Location): Promise<Event> {
        const event = await eventRepository.updateLocation(new mongoose.Types.ObjectId(eventId), location);
        if (!event) {
            throw new Error(`Event ${eventId} not found`);
        }
        this.updateItemInCache(eventId, event);
        return event;
    }

    /**
     * Update Event Ticket Tier
     * @param eventId - The ID of the event to update
     * @param ticketTierId - The ID of the ticket tier to update
     * @param ticketTier - The new ticket tier for the event
     * @returns The updated event
     */ 
    async updateEventTicketTier(eventId: string, ticketTierId: string, ticketTier: TicketTier): Promise<Event> {
        const event = await eventRepository.updateTicketTier(new mongoose.Types.ObjectId(eventId), ticketTierId, ticketTier);
        if (!event) {
            throw new Error(`Event ${eventId} not found`);
        }
        this.updateItemInCache(eventId, event);
        return event;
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