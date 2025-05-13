import mongoose from 'mongoose';
import { TicketSale, UpdateTicketSale } from '../models/ticket-sale';
import { BaseRepository } from './base-repository';
import { TicketSaleStatus } from '../models/ticket-sale';

export class TicketSaleRepository extends BaseRepository<TicketSale, UpdateTicketSale> {
    constructor() {
        super(TicketSale);
    }

    //READ OPERATIONS
    /**
     * Find ticket sales by contact ID (purchaser)
     * @param contactId - The ID of the contact to find ticket sales by
     * @returns The ticket sales found
     */
    async findByContact(contactId: mongoose.Types.ObjectId, sortedByEventId: boolean = false): Promise<TicketSale[]> {
        await this.ensureConnection();
        const query = { contact_id: contactId };
        const options = sortedByEventId ? { sort: { event_id: 1 } } : { };
        return this.find(query, options);
    }

    /**
     * Find all ticket sales by event ID
     * @param eventId - The ID of the event to find ticket sales by
     * @returns The ticket sales found
     */
    async findByEvent(eventId: mongoose.Types.ObjectId, sortedByStatus: boolean = false): Promise<TicketSale[]> {
        await this.ensureConnection();
        const query = { event_id: eventId };
        const options = sortedByStatus ? { sort: { status: 1 } } : { };
        return this.find(query, options);
    }
}

// Export a singleton instance
export const ticketSaleRepository = new TicketSaleRepository(); 