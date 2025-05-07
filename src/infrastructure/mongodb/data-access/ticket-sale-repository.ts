import mongoose from 'mongoose';
import { TicketSale, UpdateTicketSale } from '../models/ticketsale';
import { BaseRepository } from './base-repository';
import { TicketSaleStatus } from '../models/ticketsale';

export class TicketSaleRepository extends BaseRepository<TicketSale, UpdateTicketSale> {
    constructor() {
        super(TicketSale);
    }

    //READ OPERATIONS

    /**
     * Find many ticket Sales by ID
     * @param ids - The IDs of the ticket sales to find
     * @param sortedByEventId - Whether to sort the ticket sales by event ID
     * @returns The ticket sales found
     */
    async findManyById(ids: mongoose.Types.ObjectId[], sortedByEventId: boolean = false): Promise<TicketSale[]> {
        await this.ensureConnection();
        const query = { _id: { $in: ids } };
        const options = sortedByEventId ? { sort: { event_id: 1 } } : { };
        return this.model.find(query, options);
    }

    /**
     * Find ticket sales by contact ID (purchaser)
     * @param contactId - The ID of the contact to find ticket sales by
     * @returns The ticket sales found
     */
    async findByContact(contactId: mongoose.Types.ObjectId, sortedByEventId: boolean = false): Promise<TicketSale[]> {
        await this.ensureConnection();
        const query = { contact_id: contactId };
        const options = sortedByEventId ? { sort: { event_id: 1 } } : { };
        return this.model.find(query, options);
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
        return this.model.find(query, options);
    }

    /**
     * Get ticket count by event
     * @param eventId - The ID of the event to find ticket sales by
     * @param status - The status of the ticket sales count up
     * @returns The ticket count for the event
     */
    async getTicketCountByEvent(eventId: mongoose.Types.ObjectId, status?: TicketSaleStatus): Promise<number> {
        await this.ensureConnection();
        if (status) {
            return this.model.countDocuments({ event_id: eventId, status });
        }
        return this.model.countDocuments({ event_id: eventId });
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
     * Get total sales for an event
     * @param eventId - The ID of the event to find ticket sales by
     * @returns The total sales for the event
     * -note returned in cents
     */
    async getTotalSalesForEvent(eventId: mongoose.Types.ObjectId): Promise<number> {
        await this.ensureConnection();
        const result = await this.model.aggregate([
            //matches all documents with the event id and status of redeemed
            { $match: { event: eventId, status: 'redeemed' } },
            //uses _id: null to group all documents and sums the price of the tickets
            { $group: { _id: null, total: { $sum: '$price' } } }
        ]);
        return result.length > 0 ? result[0].total : 0;
    }

    //UPDATE OPERATIONS
    /**
     * Update ticket sale status
     */
    async updateStatus(ticketSaleId: mongoose.Types.ObjectId, status: TicketSaleStatus): Promise<TicketSale | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
        ticketSaleId,
            { status },
            { new: true }
        );
    }
}

// Export a singleton instance
export const ticketSaleRepository = new TicketSaleRepository(); 