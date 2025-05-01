import mongoose from 'mongoose';
import { TicketSale } from '../models/ticketsale';
import { BaseRepository } from './base-repository';

export class TicketSaleRepository extends BaseRepository<TicketSale> {
    constructor() {
        super(TicketSale);
    }

    /**
     * Find ticket sales by event ID
     */
    async findByEvent(eventId: mongoose.Types.ObjectId): Promise<TicketSale[]> {
        await this.ensureConnection();
        return this.model.find({ event: eventId });
    }

    /**
     * Find ticket sales by buyer ID
     */
    async findByBuyer(buyerId: mongoose.Types.ObjectId): Promise<TicketSale[]> {
        await this.ensureConnection();
        return this.model.find({ buyer: buyerId });
    }

    /**
     * Find ticket sales by seller ID
     */
    async findBySeller(sellerId: mongoose.Types.ObjectId): Promise<TicketSale[]> {
        await this.ensureConnection();
        return this.model.find({ seller: sellerId });
    }

    /**
     * Find ticket sales by status
     */
    async findByStatus(status: string): Promise<TicketSale[]> {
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