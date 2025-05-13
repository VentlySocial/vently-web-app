import { eventRepository, ticketSaleRepository, TicketSaleRepository } from '../mongodb/data-access';
import mongoose from 'mongoose';
import { BaseService } from './base-service';
import { TicketSale, TicketSaleStatus, UpdateTicketSale } from '../mongodb/models/ticket-sale';
import { contactService } from './contact-service';
import { eventService } from './event-service';
import { Sale } from '../mongodb/models/sub-models/sale';
export class TicketSaleService extends BaseService<TicketSale, UpdateTicketSale, TicketSaleRepository> {

    constructor() {
        super(TicketSale, ticketSaleRepository);
        this.cleanCreate = async (items: TicketSale[]): Promise<TicketSale[]> => {
            const eventExists = await eventRepository.exists(items[0].event_id);
            if (!eventExists) {
                throw new Error('Event not found');
            }
            items.forEach(item => {
                if (!item.price || item.price % 1 !== 0) {
                    throw new Error('Price must be an integer');
                }
                if (!item.purchase_info.purchase_date || item.purchase_info.purchase_date % 1 !== 0) {
                    throw new Error('Purchase date must be an integer');
                }
                if (!item.event_id) {
                    throw new Error('Event ID is required');
                }
            });
            return items;
        };
        this.postCreate = async (items: TicketSale[]): Promise<TicketSale[]> => {
            const eventExists = await eventRepository.exists(items[0].event_id);
            if (!eventExists) {
                throw new Error('Event not found');
            }
            items.forEach(async (item) => {
                const event = await eventRepository.addSale(new mongoose.Types.ObjectId(item.event_id), eventSale);
                if (!event) {
                    throw new Error(`Event ${item.event_id} not found`);
            }
            contactService.addPurchase(item.contact_id.toString(), item.id.toString());
            //TODO: add the sale information to an event
            const eventSale = {
                ticket_sale_id: item.id,
                contact_id: item.contact_id,
                status: item.status,
                ticket_tier_id: item.ticket_tier_id
            } as Sale;
        }
    }

    /**
     * Get all ticket sales for an event
     * @param eventId - The ID of the event to get ticket sales for
     * @returns The ticket sales found
     */
    async getEventTicketSales(eventId: string, sortedByStatus: boolean = false): Promise<TicketSale[]> {
        return ticketSaleRepository.findByEvent(new mongoose.Types.ObjectId(eventId), sortedByStatus);
    }

    /**
     * Get all ticket sales for a contact
     * @param contactId - The ID of the contact to get ticket sales for
     * @returns The ticket sales found
     */
    async getContactPurchases(contactId: string, sortedByEventId: boolean = false): Promise<TicketSale[]> {
        return ticketSaleRepository.findByContact(new mongoose.Types.ObjectId(contactId), sortedByEventId);
    }

    /**
     * Get many ticket sales sorted by event ID
     * @param ids - The IDs of the ticket sales to get
     * @returns The ticket sales found
     */
    async getManyTicketSalesSortedByEventId(ids: string[]): Promise<TicketSale[]> {
        return ticketSaleRepository.findManyByIdSortedByEventId(ids.map(id => new mongoose.Types.ObjectId(id)));
    }

    /**
     * Get all ticket sales for an event and ticket tier
     * @param eventId - The ID of the event to get ticket sales for
     * @param ticketTierId - The ID of the ticket tier to get ticket sales for
     * @returns The ticket sales found
     */
    async getEventTicketSalesByTicketTier(eventId: string, ticketTierId: string): Promise<TicketSale[]> {
        return ticketSaleRepository.findByEventAndTicketTier(new mongoose.Types.ObjectId(eventId), new mongoose.Types.ObjectId(ticketTierId));
    }

    /**
     * Update the status of a ticket sale
     * @param ticketSaleId - The ID of the ticket sale to update
     * @param status - The new status of the ticket sale
     * @returns The updated ticket sale
     */
    async updateTicketSaleStatus(ticketSaleId: mongoose.Types.ObjectId, status: TicketSaleStatus): Promise<TicketSale> {
        const ticketSale = await ticketSaleRepository.updateStatus(ticketSaleId, status);
        if (!ticketSale) {
            throw new Error('Ticket sale not found');
        }
        const event = await eventRepository.changeSaleStatus(new mongoose.Types.ObjectId(ticketSale.event_id), new mongoose.Types.ObjectId(ticketSale.id), status);
        if (!event) {
            throw new Error(`Event ${ticketSale.event_id} not found`);
        }
        eventService.updateItemInCache(ticketSale.event_id.toString(), event);
        this.updateItemInCache(ticketSale.id, ticketSale);
        return ticketSale;
    }

    /**
     * Get the total sales and ticket count for an event
     * @param eventId - The ID of the event to get sales stats for
     * @returns The total sales and ticket count for the event
     */
    async getEventSalesStats(eventId: string): Promise<{ totalSales: number, ticketCount: number, averageTicketPrice: number }> {
        const eventObjectId = new mongoose.Types.ObjectId(eventId);
        
        const totalSales = await ticketSaleRepository.getTotalSalesForEvent(eventObjectId);
        const ticketCount = await ticketSaleRepository.getTicketCountByEvent(eventObjectId);
        
        return {
            totalSales,
            ticketCount,
            averageTicketPrice: ticketCount > 0 ? totalSales / ticketCount : 0
        };
    }
}

export const ticketSaleService = new TicketSaleService(); 