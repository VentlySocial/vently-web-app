import { ticketSaleRepository, eventRepository, userRepository } from '../mongodb/data-access';
import mongoose from 'mongoose';

export class TicketSaleService {
    async createTicketSale(
        eventId: string,
        buyerId: string,
        sellerId: string,
        quantity: number,
        pricePerTicket: number,
        paymentMethod: string,
        notes?: string
    ) {
        try {
        // Verify event exists
        const event = await eventRepository.findById(eventId);
        if (!event) {
            throw new Error('Event not found');
        }

        // Calculate total amount
        const amount = quantity * pricePerTicket;

        // Create new ticket sale
        const ticketSale = await ticketSaleRepository.create({
            event: new mongoose.Types.ObjectId(eventId),
            buyer: new mongoose.Types.ObjectId(buyerId),
            seller: new mongoose.Types.ObjectId(sellerId),
            quantity,
            price_per_ticket: pricePerTicket,
            amount,
            payment_method: paymentMethod,
            status: 'completed', // Default status
            notes,
            date_created: new Date()
        });

        // Add buyer to event attendees
        await eventRepository.addAttendee(eventId, new mongoose.Types.ObjectId(buyerId));

        return ticketSale;
        } catch (error) {
        console.error('Error creating ticket sale:', error);
        throw error;
        }
    }

    async getTicketSaleById(ticketSaleId: string) {
        return ticketSaleRepository.findById(ticketSaleId);
    }

    async getEventTicketSales(eventId: string) {
        return ticketSaleRepository.findByEvent(new mongoose.Types.ObjectId(eventId));
    }

    async getUserPurchases(userId: string) {
        return ticketSaleRepository.findByBuyer(new mongoose.Types.ObjectId(userId));
    }

    async getUserSales(userId: string) {
        return ticketSaleRepository.findBySeller(new mongoose.Types.ObjectId(userId));
    }

    async updateTicketSaleStatus(ticketSaleId: string, status: string) {
        const validStatuses = ['pending', 'completed', 'refunded', 'cancelled'];
        
        if (!validStatuses.includes(status)) {
        throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
        }
        
        return ticketSaleRepository.updateStatus(ticketSaleId, status);
    }

    async updateTicketSale(
        ticketSaleId: string,
        updateData: {
        quantity?: number;
        pricePerTicket?: number;
        paymentMethod?: string;
        notes?: string;
        }
    ) {
        const formattedData: any = {};
        
        if (updateData.quantity) {
        formattedData.quantity = updateData.quantity;
        
        // If price per ticket is available, recalculate amount
        if (updateData.pricePerTicket) {
            formattedData.price_per_ticket = updateData.pricePerTicket;
            formattedData.amount = updateData.quantity * updateData.pricePerTicket;
        } else {
            // Get current price per ticket and recalculate
            const ticketSale = await ticketSaleRepository.findById(ticketSaleId);
            if (ticketSale) {
            formattedData.amount = updateData.quantity * ticketSale.price_per_ticket;
            }
        }
        } else if (updateData.pricePerTicket) {
        // Only price changed, need to get current quantity
        formattedData.price_per_ticket = updateData.pricePerTicket;
        
        const ticketSale = await ticketSaleRepository.findById(ticketSaleId);
        if (ticketSale) {
            formattedData.amount = ticketSale.quantity * updateData.pricePerTicket;
        }
        }
        
        if (updateData.paymentMethod) {
        formattedData.payment_method = updateData.paymentMethod;
        }
        
        if (updateData.notes !== undefined) {
        formattedData.notes = updateData.notes;
        }
        
        return ticketSaleRepository.updateById(ticketSaleId, formattedData);
    }

    async getEventSalesStats(eventId: string) {
        const eventObjectId = new mongoose.Types.ObjectId(eventId);
        
        const totalSales = await ticketSaleRepository.getTotalSalesForEvent(eventObjectId);
        const ticketCount = await ticketSaleRepository.getTicketCountByEvent(eventObjectId);
        
        return {
        totalSales,
        ticketCount,
        averageTicketPrice: ticketCount > 0 ? totalSales / ticketCount : 0
        };
    }

    async deleteTicketSale(ticketSaleId: string) {
        // Get ticket sale to find buyer and event
        const ticketSale = await ticketSaleRepository.findById(ticketSaleId);
        
        if (ticketSale && ticketSale.status === 'completed') {
        // Remove buyer from event attendees if this was their only ticket
        const buyerTickets = await ticketSaleRepository.findByBuyer(ticketSale.buyer);
        const otherTicketsForSameEvent = buyerTickets.filter(
            ticket => ticket._id.toString() !== ticketSaleId && 
                    ticket.event.toString() === ticketSale.event.toString() &&
                    ticket.status === 'completed'
        );
        
        if (otherTicketsForSameEvent.length === 0) {
            // This was their only ticket, remove from attendees
            await eventRepository.removeAttendee(
            ticketSale.event.toString(),
            ticketSale.buyer
            );
        }
        }
        
        return ticketSaleRepository.deleteById(ticketSaleId);
    }
}

export const ticketSaleService = new TicketSaleService(); 