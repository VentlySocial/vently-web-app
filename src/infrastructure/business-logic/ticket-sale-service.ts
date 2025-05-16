import { eventRepository, ticketSaleRepository, TicketSaleRepository } from '../mongodb/data-access';
import mongoose from 'mongoose';
import { BaseService, ValidationError } from './base-service';
import { TicketSale, TicketSaleStatus, UpdateTicketSale } from '../mongodb/models/ticket-sale';
import { contactRepository } from '../mongodb/data-access';
import { TicketTier } from '../mongodb/models/sub-models/ticket-tier';
import { validate as uuidValidate } from 'uuid';
import { contactService } from './contact-service';
import { eventService } from './event-service';
export class TicketSaleService extends BaseService<TicketSale, UpdateTicketSale, TicketSaleRepository> {

    constructor() {
        super(TicketSale, ticketSaleRepository);
        this.cleanCreate = async (createTicketSales: TicketSale[]): Promise<TicketSale[]> => {
            const errors: ValidationError[] = [];
            
            const cleanedTicketSales = createTicketSales.map((ticketSale, index) => {
                //Trim the ticket tier id and check if it is a valid uuid
                ticketSale.ticket_tier_id = ticketSale.ticket_tier_id.trim();
                if (!uuidValidate(ticketSale.ticket_tier_id)) {
                    errors.push(new ValidationError(`Ticket sale at index ${index} has an invalid ticket tier id`));
                }
                ticketSale.purchase_info.stripe_id = ticketSale.purchase_info.stripe_id.trim();

                //Check that the purchase date and price are non-negative integers
                if (ticketSale.purchase_info.purchase_date && (ticketSale.purchase_info.purchase_date < 0 || !Number.isInteger(ticketSale.purchase_info.purchase_date))) {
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
            //Add the ticket sale to the event and contact
            const sortedByEvent = new Map<string, TicketSale[]>();
            const sortedByContact = new Map<string, TicketSale[]>();
            createdTicketSales.forEach(ticketSale => {
                if (!sortedByEvent.has(ticketSale.event_id.toString())) {
                    sortedByEvent.set(ticketSale.event_id.toString(), [ticketSale]);
                } else {
                    sortedByEvent.set(ticketSale.event_id.toString(), [...sortedByEvent.get(ticketSale.event_id.toString())!, ticketSale]);
                }
                if (!sortedByContact.has(ticketSale.contact_id.toString())) {
                    sortedByContact.set(ticketSale.contact_id.toString(), [ticketSale]);
                } else {
                    sortedByContact.set(ticketSale.contact_id.toString(), [...sortedByContact.get(ticketSale.contact_id.toString())!, ticketSale]);
                }
            });
            try {
                await Promise.all(Array.from(sortedByEvent.entries()).map(async ([eventId, ticketSales]) => {
                    await eventService.addTicketSales(eventId, ticketSales);
                }));
            } catch (error) {
                throw new ValidationError(`Failed to add ticket sales to event: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
            try {
                await Promise.all(Array.from(sortedByContact.entries()).map(async ([contactId, ticketSales]) => {
                    await contactService.addPurchase(contactId, ticketSales.map(ticketSale => ticketSale.id));
                }));
            } catch (error) {
                throw new ValidationError(`Failed to add ticket sales to contact: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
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