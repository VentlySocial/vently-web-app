import { eventRepository, ticketSaleRepository, TicketSaleRepository } from '../mongodb/data-access';
import mongoose from 'mongoose';
import { BaseService, ValidationError } from './base-service';
import { TicketSale, TicketSaleStatus, UpdateTicketSale } from '../mongodb/models/ticket-sale';
import { contactRepository } from '../mongodb/data-access';
import { validate as uuidValidate } from 'uuid';
import { eventService, contactService } from './index';
import { UpdateEvent } from '../mongodb/models/event';

export class TicketSaleService extends BaseService<TicketSale, UpdateTicketSale, TicketSaleRepository> {

    constructor() {
        super(TicketSale, ticketSaleRepository);
        this.cleanCreate = async (createTicketSales: TicketSale[]): Promise<TicketSale[]> => {
            const errors: ValidationError[] = [];
            
            // Initial validation and cleaning
            const cleanedTicketSales = createTicketSales.map((ticketSale, index) => {
                // Trim and validate ticket tier id
                ticketSale.ticket_tier_id = ticketSale.ticket_tier_id.trim();
                if (!uuidValidate(ticketSale.ticket_tier_id)) {
                    errors.push(new ValidationError(`Ticket sale at index ${index} has an invalid ticket tier id`));
                }
                
                // Trim stripe id
                ticketSale.purchase_info.stripe_id = ticketSale.purchase_info.stripe_id.trim();

                // Validate purchase date and price
                if (ticketSale.purchase_info.purchase_date && 
                    (ticketSale.purchase_info.purchase_date < 0 || !Number.isInteger(ticketSale.purchase_info.purchase_date))) {
                    errors.push(new ValidationError(`Ticket sale at index ${index} has an invalid purchase date`));
                }
                if (ticketSale.price && (ticketSale.price < 0 || !Number.isInteger(ticketSale.price))) {
                    errors.push(new ValidationError(`Ticket sale at index ${index} has an invalid price`));
                }
                return ticketSale;
            });

            // Group by event and contact more efficiently
            const eventTicketCounts = new Map<mongoose.Types.ObjectId, Map<string, number>>();
            const contactTickets = new Map<mongoose.Types.ObjectId, TicketSale[]>();
            
            for (const ticketSale of cleanedTicketSales) {
                // Group by event and ticket tier
                const eventTiers = eventTicketCounts.get(ticketSale.event_id) ?? new Map<string, number>();
                const currentCount = eventTiers.get(ticketSale.ticket_tier_id) ?? 0;
                eventTiers.set(ticketSale.ticket_tier_id, currentCount + 1);
                eventTicketCounts.set(ticketSale.event_id, eventTiers);
                
                // Group by contact
                const contactTicketsList = contactTickets.get(ticketSale.contact_id) ?? [];
                contactTicketsList.push(ticketSale);
                contactTickets.set(ticketSale.contact_id, contactTicketsList);
            }

            try {
                // Validate events and contacts in parallel
                const [events, missingContactIds] = await Promise.all([
                    eventRepository.findByIds(Array.from(eventTicketCounts.keys())),
                    contactRepository.missingIds(Array.from(contactTickets.keys()))
                ]);

                // Check for missing events
                if (events.length !== eventTicketCounts.size) {
                    const missingEventIds = Array.from(eventTicketCounts.keys())
                        .filter(id => !events.some(event => event.id === id));
                    errors.push(new ValidationError(`Events with ids ${missingEventIds.join(', ')} not found`));
                }

                // Check for missing contacts
                if (missingContactIds.length > 0) {
                    errors.push(new ValidationError(`Contacts with ids ${missingContactIds.join(', ')} not found`));
                }

                // Validate ticket tiers and availability
                for (const [eventId, ticketTierCounts] of eventTicketCounts) {
                    const event = events.find(event => event.id === eventId);
                    if (!event) continue;

                    for (const [ticketTierId, quantity] of ticketTierCounts) {
                        const ticketTier = event.ticket_tiers.find(tier => tier.id === ticketTierId);
                        if (!ticketTier) {
                            errors.push(new ValidationError(`Ticket tier id ${ticketTierId} not found on event ${eventId}`));
                        } else if (ticketTier.number_remaining !== null && ticketTier.number_remaining < quantity) {
                            errors.push(new ValidationError(
                                `Ticket tier id ${ticketTierId} has ${quantity} tickets sold, but only ${ticketTier.number_remaining} available on event ${eventId}`
                            ));
                        }
                    }
                }
            } catch (error) {
                errors.push(new ValidationError(
                    `Failed to validate ticket sales: ${error instanceof Error ? error.message : 'Unknown error'}`
                ));
            }

            if (errors.length > 0) {
                throw new ValidationError(`Validation failed: ${errors.map(e => e.message).join(';\n')}`);
            }

            return cleanedTicketSales;
        }

        this.postCreate = async (createdTicketSales: TicketSale[]): Promise<TicketSale[]> => {
            //Add the ticket sale to the event and contact
            // Group by event and contact more efficiently
            const eventTicketCounts = new Map<mongoose.Types.ObjectId, Map<string, number>>();
            const contactTickets = new Map<mongoose.Types.ObjectId, TicketSale[]>();
            const eventTickets = new Map<mongoose.Types.ObjectId, TicketSale[]>();
            
            for (const ticketSale of createdTicketSales) {
                // Group by event and ticket tier
                const eventTiers = eventTicketCounts.get(ticketSale.event_id) ?? new Map<string, number>();
                const currentCount = eventTiers.get(ticketSale.ticket_tier_id) ?? 0;
                eventTiers.set(ticketSale.ticket_tier_id, currentCount + 1);
                eventTicketCounts.set(ticketSale.event_id, eventTiers);
                
                // Group by contact
                const contactTicketsList = contactTickets.get(ticketSale.contact_id) ?? [];
                contactTicketsList.push(ticketSale);
                contactTickets.set(ticketSale.contact_id, contactTicketsList);

                const eventTicketsList = eventTickets.get(ticketSale.event_id) ?? [];
                eventTicketsList.push(ticketSale);
                eventTickets.set(ticketSale.event_id, eventTicketsList);
            }

            const events = await eventRepository.findByIds(Array.from(eventTicketCounts.keys()));

            for (const event of events) {
                const currEvent = eventTicketCounts.get(event.id);
                if (currEvent !== undefined) {
                    for (const [ticketTierId, quantity] of currEvent.entries()) {
                        const ticketTier = event.ticket_tiers.find(tier => tier.id === ticketTierId);
                        if (ticketTier!.number_remaining !== null) {
                            ticketTier!.number_remaining -= quantity;
                        }
                    }
                }
            }
            
            try {

                const queries = [];
                // First, prepare all the operations without executing them
                const contactOperations = Array.from(contactTickets.entries()).map(([contactId, ticketSales]) => 
                    contactService.addPurchase(contactId.toString(), ticketSales.map(ticketSale => ticketSale.id.toString()))
                );
                queries.push(...contactOperations);
                const eventOperations = Array.from(eventTickets.entries()).map(([eventId, ticketSales]) => 
                    eventService.addTicketSales(eventId.toString(), ticketSales)
                );
                queries.push(...eventOperations);

                if (events.length > 0) {
                    const eventUpdateOperation = eventService.updateItems(events.map(event =>({
                        _id: event._id,
                        name: event.name,
                        image_url: event.image_url,
                        description: event.description,
                        event_times: event.event_times,
                        status: event.status,
                        location: event.location,
                        ticket_tiers: event.ticket_tiers
                    } as UpdateEvent)));
                    queries.push(eventUpdateOperation);
                }

                // Execute all operations in parallel
                await Promise.all(queries);
            } catch (error) {
                throw new ValidationError(`Failed to process ticket sales: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
            return Promise.resolve(createdTicketSales);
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