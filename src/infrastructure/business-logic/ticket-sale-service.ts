import { eventRepository, ticketSaleRepository, TicketSaleRepository } from '../mongodb/data-access';
import mongoose from 'mongoose';
import { BaseService, ValidationError } from './base-service';
import { TicketSale, TicketSaleStatus, UpdateTicketSale } from '../mongodb/models/ticket-sale';
import { contactRepository } from '../mongodb/data-access';
import { TicketTier } from '../mongodb/models/sub-models/ticket-tier';

export class TicketSaleService extends BaseService<TicketSale, UpdateTicketSale, TicketSaleRepository> {

    constructor() {
        super(TicketSale, ticketSaleRepository);
        this.cleanCreate = async (createTicketSales: TicketSale[]): Promise<TicketSale[]> => {
            const errors: ValidationError[] = [];
            
            const cleanedTicketSales = createTicketSales.map((ticketSale, index) => {
                ticketSale.ticket_tier_id = ticketSale.ticket_tier_id.trim();
                ticketSale.purchase_info.stripe_id = ticketSale.purchase_info.stripe_id.trim();
                if (ticketSale.purchase_info.purchase_date && !Number.isInteger(ticketSale.purchase_info.purchase_date)) {
                    errors.push(new ValidationError(`Ticket sale at index ${index} has an invalid purchase date`));
                }
                if (ticketSale.price && (ticketSale.price < 0 || !Number.isInteger(ticketSale.price))) {
                    errors.push(new ValidationError(`Ticket sale at index ${index} has an invalid price`));
                }
                return ticketSale;
            });
            
            // Check for missing references
            try {
                await Promise.all(cleanedTicketSales.map(async (ticketSale, index) => {
                    // Check if contact exists
                    try {
                        const missingContactIds = await contactRepository.missingIds([ticketSale.contact_id]);
                        if (missingContactIds.length > 0) {
                            errors.push(new ValidationError(`Ticket sale at index ${index} has an invalid contact id`));
                        }
                    } catch (error) {   
                        errors.push(new ValidationError(`Failed to validate contact for ticket sale ${ticketSale._id}: ${error instanceof Error ? error.message : 'Unknown error'}`));
                    }
                    // Check if event exists
                    try {
                        const missingEventIds = await eventRepository.missingIds([ticketSale.event_id]);
                        if (missingEventIds.length > 0) {
                            errors.push(new ValidationError(`Ticket sale at index ${index} has an invalid event id`));
                        }
                    } catch (error) {
                        errors.push(new ValidationError(`Failed to validate event for ticket sale ${ticketSale._id}: ${error instanceof Error ? error.message : 'Unknown error'}`));
                    }
                    // Check if ticket tier exists
                    try {
                        const event = await eventRepository.findById(ticketSale.event_id);
                        if (event && ticketSale.ticket_tier_id && !event.ticket_tiers.some((tier: TicketTier) => tier.id === ticketSale.ticket_tier_id)) {
                            errors.push(new ValidationError(`Ticket sale at index ${index} has an invalid ticket tier id`));
                        }
                    } catch (error) {
                        errors.push(new ValidationError(`Failed to validate ticket tier for ticket sale ${ticketSale._id}: ${error instanceof Error ? error.message : 'Unknown error'}`));
                    }
                }));
            } catch (error) {
                if (error instanceof Error) {
                    errors.push(new ValidationError(`Failed to validate ticket sales: ${error.message}`));
                } else {
                    errors.push(new ValidationError('Failed to validate ticket sales: Unknown error'));
                }
            }
            
            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }
            
            return cleanedTicketSales;
        }

        this.postCreate = async (createdTicketSales: TicketSale[]): Promise<TicketSale[]> => {
            //TODO: add ticket sale to event and to contact
            return createdTicketSales;
        }

        this.cleanUpdate = async (updateTicketSales: UpdateTicketSale[]): Promise<UpdateTicketSale[]> => {
            
            const errors: ValidationError[] = [];
            updateTicketSales.map(updateTicketSale => {
                if (updateTicketSale.status) {
                    if (!Object.values(TicketSaleStatus).includes(updateTicketSale.status)) {
                        errors.push(new ValidationError('Ticket sale with id ' + updateTicketSale._id + ' has an invalid status'));
                    }
                }
                return updateTicketSale;
            })
            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }
            return updateTicketSales;
        }
    }

    /**
     * Get all ticket sales for an event
     * @param eventId - The ID of the event to get ticket sales for
     * @returns The ticket sales found
     */
    async getEventTicketSales(eventId: string): Promise<TicketSale[]> {
        return ticketSaleRepository.findByEvent(new mongoose.Types.ObjectId(eventId));
    }

    /**
     * Get all ticket sales for a contact
     * @param contactId - The ID of the contact to get ticket sales for
     * @returns The ticket sales found
     */
    async getContactPurchases(contactId: string): Promise<TicketSale[]> {
        return ticketSaleRepository.findByContact(new mongoose.Types.ObjectId(contactId));
    }
}

export const ticketSaleService = new TicketSaleService(); 