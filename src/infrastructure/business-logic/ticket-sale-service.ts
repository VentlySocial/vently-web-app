import { eventRepository, ticketSaleRepository, TicketSaleRepository } from '../mongodb/data-access';
import mongoose from 'mongoose';
import { BaseService, ValidationError } from './base-service';
import { TicketSale, TicketSaleStatus, UpdateTicketSale } from '../mongodb/models/ticket-sale';
import { contactRepository } from '../mongodb/data-access';
import { TicketTier } from '../mongodb/models/sub-models/ticket-tier';
import { validate as uuidValidate } from 'uuid';
import { eventService, contactService } from './index';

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
            
            //Sort the tickets by event and contact, to minimize the number of database calls
            const sortedByEvent = new Map<mongoose.Types.ObjectId, Map<string, number>>();
            const sortedByContact = new Map<mongoose.Types.ObjectId, TicketSale[]>();
            cleanedTicketSales.forEach(ticketSale => {
                if (!sortedByEvent.has(ticketSale.event_id)) {
                    const sortedByTicketTier = new Map<string, number>();
                    sortedByTicketTier.set(ticketSale.ticket_tier_id, 1);
                    sortedByEvent.set(ticketSale.event_id, sortedByTicketTier);
                } else {
                    sortedByEvent.get(ticketSale.event_id)!.set(ticketSale.ticket_tier_id, sortedByEvent.get(ticketSale.event_id)!.get(ticketSale.ticket_tier_id)! + 1);
                }
                if (!sortedByContact.has(ticketSale.contact_id)) {
                    sortedByContact.set(ticketSale.contact_id, [ticketSale]);
                } else {
                    sortedByContact.set(ticketSale.contact_id, [...sortedByContact.get(ticketSale.contact_id)!, ticketSale]);
                }
            });
            // Check for missing references
            try {
                const events = await eventRepository.findByIds(Array.from(sortedByEvent.keys()));
                if (events.length !== sortedByEvent.size) {
                    errors.push(new ValidationError(`Events with ids ${Array.from(sortedByEvent.keys()).filter(id => !events.some(event => event.id === id)).join(', ')} not found`));
                }
                const missingContactIds = await contactRepository.missingIds(Array.from(sortedByContact.keys()));
                if (missingContactIds.length > 0) {
                    errors.push(new ValidationError(`Contacts with ids ${missingContactIds.join(', ')} not found`));
                }

                //Check that the ticket tier ids are valid and that the number of tickets sold does not exceed the number of tickets remaining
                Array.from(sortedByEvent.entries()).forEach(async ([eventId, sortedByTicketTier]) => {
                    const event = await eventRepository.findById(eventId);
                    Array.from(sortedByTicketTier.entries()).forEach(([ticketTierId, quantity]) => {
                        const ticketTier = event?.ticket_tiers.find(tier => tier.id === ticketTierId);
                        if (ticketTier === undefined) {
                            errors.push(new ValidationError(`Ticket tier id ${ticketTierId} not found on event ${eventId}`));
                        } else if (ticketTier.number_remaining !== null && ticketTier.number_remaining < sortedByTicketTier.get(ticketTierId)!) {
                            errors.push(new ValidationError(`Ticket tier id ${ticketTierId} has ${quantity} tickets sold, but only ${ticketTier.number_remaining} available on event ${eventId}`));
                        }
                    });
                });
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
            const sortedByEvent = new Map<mongoose.Types.ObjectId, TicketSale[]>();
            const sortedByContact = new Map<mongoose.Types.ObjectId, TicketSale[]>();
            createdTicketSales.forEach(ticketSale => {
                if (!sortedByEvent.has(ticketSale.event_id)) {
                    sortedByEvent.set(ticketSale.event_id, [ticketSale]);
                } else {
                    sortedByEvent.set(ticketSale.event_id, [...sortedByEvent.get(ticketSale.event_id)!, ticketSale]);
                }
                if (!sortedByContact.has(ticketSale.contact_id)) {
                    sortedByContact.set(ticketSale.contact_id, [ticketSale]);
                } else {
                    sortedByContact.set(ticketSale.contact_id, [...sortedByContact.get(ticketSale.contact_id)!, ticketSale]);
                }
            });
            try {
                await Promise.all(Array.from(sortedByEvent.entries()).map(async ([eventId, ticketSales]) => {
                    const event = await eventRepository.findById(eventId);
                    if (!event) {
                        throw new ValidationError(`Event ${eventId} not found`);
                    }

                    await eventService.addTicketSales(event.id, ticketSales);
                }));
            } catch (error) {
                throw new ValidationError(`Failed to add ticket sales to event: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
            try {
                await Promise.all(Array.from(sortedByContact.entries()).map(async ([contactId, ticketSales]) => {
                    await contactService.addPurchase(contactId.toString(), ticketSales.map(ticketSale => ticketSale.id.toString()));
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