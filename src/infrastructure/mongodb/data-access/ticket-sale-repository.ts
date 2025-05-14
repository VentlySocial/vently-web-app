import mongoose from 'mongoose';
import { TicketSale, UpdateTicketSale } from '../models/ticket-sale';
import { BaseRepository } from './base-repository';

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
    async findByContact(contactId: mongoose.Types.ObjectId): Promise<TicketSale[]> {
        await this.ensureConnection();
        const query = { contact_id: contactId };
        return this.find(query);
    }

    /**
     * Find all ticket sales by event ID
     * @param eventId - The ID of the event to find ticket sales by
     * @returns The ticket sales found
     */
    async findByEvent(eventId: mongoose.Types.ObjectId): Promise<TicketSale[]> {
        await this.ensureConnection();
        const query = { event_id: eventId };
        return this.find(query);
    }
}

// Export a singleton instance
export const ticketSaleRepository = new TicketSaleRepository(); 