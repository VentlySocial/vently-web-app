import mongoose from 'mongoose';
import { TicketSale } from '../models/ticketsale';
import { BaseRepository } from './base-repository';
import { TicketSaleStatus } from '../models/ticketsale';

export class TicketSaleRepository extends BaseRepository<TicketSale> {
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
        return this.model.find({ contact_id: contactId });
    }

    /**
     * Find all ticket sales by event ID
     * @param eventId - The ID of the event to find ticket sales by
     * @returns The ticket sales found
     */
    async findByEvent(eventId: mongoose.Types.ObjectId): Promise<TicketSale[]> {
        await this.ensureConnection();
        return this.model.find({ event_id: eventId });
    }

    /**
     * Find ticket sales by event ID and ticket tier ID
     * @param eventId - The ID of the event to find ticket sales by
     * @param ticketTierId - The ID of the ticket tier to find ticket sales by
     * @param sortedByContactID - Whether to sort the ticket sales by contact ID
     * -further sorting should be done in the service layer or client side
     * @returns The ticket sales found
     */
    async findByEventAndTicketTier(eventId: mongoose.Types.ObjectId, ticketTierId: mongoose.Types.ObjectId, sortedByContactID: boolean = false): Promise<TicketSale[]> {
        await this.ensureConnection();
        const query = { event_id: eventId, ticket_tier_id: ticketTierId };
        const options = sortedByContactID ? { sort: { contact_id: 1 } } : { };
        return this.model.find(query, options);
    }

    /**
     * Find ticket sales by event ID and contact ID
     * @param eventId - The ID of the event to find ticket sales by
     * @param contactId - The ID of the contact to find ticket sales by
     * @returns The ticket sales found
     */
    async findByEventAndContact(eventId: mongoose.Types.ObjectId, contactId: mongoose.Types.ObjectId): Promise<TicketSale[]> {
        await this.ensureConnection();
        return this.model.find({ event_id: eventId, contact_id: contactId });
    }

    /**
     * Find ticket sales by buyer ID
     * @param buyerId - The ID of the buyer to find ticket sales by
     * @returns The ticket sales found
     */
    async findByBuyer(buyerId: mongoose.Types.ObjectId): Promise<TicketSale[]> {
        await this.ensureConnection();
        return this.model.find({ contact_id: buyerId });
    }

    /**
     * Find ticket sales by status
     */
    async findByStatus(status: TicketSaleStatus): Promise<TicketSale[]> {
        await this.ensureConnection();
        return this.model.find({ status });
    }

    /**
     * Update ticket sale status
     */
    async updateStatus(ticketSaleId: string, status: string): Promise<TicketSale | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
        ticketSaleId,
        { status },
        { new: true }
        );
    }

    /**
     * Get total sales for an event
     */
    async getTotalSalesForEvent(eventId: mongoose.Types.ObjectId): Promise<number> {
        await this.ensureConnection();
        const result = await this.model.aggregate([
        { $match: { event: eventId, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        
        return result.length > 0 ? result[0].total : 0;
    }

    /**
     * Get ticket count by event
     */
    async getTicketCountByEvent(eventId: mongoose.Types.ObjectId): Promise<number> {
        await this.ensureConnection();
        return this.model.countDocuments({ event: eventId, status: 'completed' });
    }
}

// Export a singleton instance
export const ticketSaleRepository = new TicketSaleRepository(); 