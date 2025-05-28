import { EventRepository, eventRepository } from '../mongodb/data-access/event-repository';
import mongoose from 'mongoose';
import { UpdateEvent, Event } from '../mongodb/models/event';
import { BaseService, ValidationError } from './base-service';
import { TicketTier } from '../mongodb/models/sub-models/ticket-tier';
import { communityRepository } from '../mongodb/data-access/community-repository';
import { isValidCoordinate } from '../utils/longitudeLatitude';
import { ticketSaleRepository } from '../mongodb/data-access/ticket-sale-repository';
import { contactRepository } from '../mongodb/data-access/contact-repository';
import { TicketSale } from '../mongodb/models/ticket-sale';
import { Sale } from '../mongodb/models/sub-models/sale';
import { v4 as uuidv4 } from 'uuid';
export class EventService extends BaseService<Event, UpdateEvent, EventRepository> {

    constructor() {
        super(Event, eventRepository);
        
        this.cleanCreate = async (createEvents: Event[]): Promise<Event[]> => {
            const errors: ValidationError[] = [];
            
            const validTierIds: string[] = [];
            const cleanedEvents = createEvents.map((createEvent, index) => {
                // Data transformation (necessary)
                createEvent.name = createEvent.name?.trim() || "";
                createEvent.image_url = createEvent.image_url?.trim() || null;
                createEvent.description = createEvent.description?.trim() || "";
                
                // Business logic validations (necessary)
                if (createEvent.event_times?.start_date && createEvent.event_times?.end_date) {
                    if (createEvent.event_times.start_date > createEvent.event_times.end_date) {
                        errors.push(new ValidationError(
                            `Event at index ${index} has a start date after the end date`
                        ));
                    }
                }
                
                createEvent.location.address = createEvent.location.address?.trim() || "";
                createEvent.location.city = createEvent.location.city?.trim() || "";
                createEvent.location.state = createEvent.location.state?.trim() || "";
                createEvent.location.zip_code = createEvent.location.zip_code?.trim() || "";
                if (createEvent.location?.coordinates) {
                    if (!isValidCoordinate(
                        createEvent.location.coordinates.latitude,
                        createEvent.location.coordinates.longitude
                    )) {
                        errors.push(new ValidationError(
                            `Event at index ${index} has invalid coordinates`
                        ));
                    }
                }
                
                createEvent.ticket_tiers = createEvent.ticket_tiers?.map((tier) => {
                    tier.id = uuidv4();
                    tier.name = tier.name?.trim() || "";
                    tier.description = tier.description?.trim() || "";
                    if (tier.price && (tier.price < 0 || !Number.isInteger(tier.price))) {
                        errors.push(new ValidationError(`Ticket tier prices must be non-negative integers`));
                    }
                    if (tier.capacity && (tier.capacity < 0 || !Number.isInteger(tier.capacity))) {
                        errors.push(new ValidationError(`Ticket tier capacities must be non-negative integers`));
                    }
                    if (tier.number_remaining && (tier.number_remaining < 0 || !Number.isInteger(tier.number_remaining))) {
                        errors.push(new ValidationError(`Ticket tier number remaining must be non-negative integers`));
                    }
                    if (tier.sales_window.duration < 0 || !Number.isInteger(tier.sales_window.duration)) {
                        errors.push(new ValidationError(`Ticket tier sales window duration must be non-negative integers`));
                    }
                    tier.sales_window.timezone = tier.sales_window.timezone?.trim() || "";
                    validTierIds.push(tier.id);
                    return tier;
                });
                
                if (createEvent.ticket_tiers.length === 0) {
                    const defaultTier: TicketTier = {
                        id: uuidv4(),
                        name: "",
                        description: "",
                        price: null,
                        capacity: null,
                        number_remaining: null,
                        sales_window: {
                            date: new Date(),
                            duration: Infinity,
                            timezone: "America/Los_Angeles"
                        }
                    }
                    createEvent.ticket_tiers.push(defaultTier);
                }

                createEvent.sales = createEvent.sales?.map((sale) => {
                    if (!validTierIds.includes(sale.ticket_tier_id)) {
                        errors.push(new ValidationError(`Sale with id ${sale.ticket_sale_id} has an invalid ticket tier id ${sale.ticket_tier_id}`));
                    }
                    return sale;
                });
                
                return createEvent;
            });
            
            // Database validation (necessary)
            try {
                await Promise.all(cleanedEvents.map(async (event, index) => {
                    try {
                        const missingCommunityIds = await communityRepository.missingIds([event.community_id]);
                        if (missingCommunityIds.length > 0) {
                            errors.push(new ValidationError(
                                `Event at index ${index} has an invalid community id`
                            ));
                        }
                    } catch (error) {
                        errors.push(new ValidationError(
                            `Failed to validate community for event ${event._id}: ${error instanceof Error ? error.message : 'Unknown error'}`
                        ));
                    }
                    await Promise.all(event.sales.map(async (sale) => {
                        try {
                            const missingSaleIds = await ticketSaleRepository.missingIds([sale.ticket_sale_id]);
                            if (missingSaleIds.length > 0) {
                                errors.push(new ValidationError(
                                    `Sale with id ${sale.ticket_sale_id} has an invalid sale id`
                                ));
                            }
                        } catch (error) {
                            errors.push(new ValidationError(
                                `Failed to validate sale for event ${event._id}: ${error instanceof Error ? error.message : 'Unknown error'}`
                            ));
                        }
                        try {
                            const missingContactIds = await contactRepository.missingIds([sale.contact_id]);
                            if (missingContactIds.length > 0) {
                                errors.push(new ValidationError(
                                    `Sale with id ${sale.ticket_sale_id} has an invalid contact id ${sale.contact_id}`
                                ));
                            }
                        } catch (error) {
                            errors.push(new ValidationError(
                                `Failed to validate contact for event ${event._id}: ${error instanceof Error ? error.message : 'Unknown error'}`
                            ));
                        }
                    }));
                }));
            } catch (error) {
                if (error instanceof Error) {
                    errors.push(new ValidationError(`Failed to validate communities: ${error.message}`));
                } else {
                    errors.push(new ValidationError('Failed to validate communities: Unknown error'));
                }
            }
            
            if (errors.length > 0) {
                throw new ValidationError(`Validation failed: ${errors.map(e => e.message).join(';\n')}`);
            }
            return cleanedEvents;
        }

        this.cleanUpdate = async (updateEvents: UpdateEvent[]): Promise<UpdateEvent[]> => {
            const errors: ValidationError[] = [];
            
            const cleanedUpdateEvents = updateEvents.map((updateEvent, index) => {
                if (updateEvent.name) {
                    updateEvent.name = updateEvent.name.trim();
                }
                if (updateEvent.image_url) {
                    updateEvent.image_url = updateEvent.image_url?.trim() || null;
                }
                if (updateEvent.description) {
                    updateEvent.description = updateEvent.description.trim();
                }
                if (updateEvent.event_times) {
                    if (updateEvent.event_times.start_date && updateEvent.event_times.end_date) {
                        if (updateEvent.event_times.start_date > updateEvent.event_times.end_date) {
                            errors.push(new ValidationError(`Event at index ${index} has a start date after the end date`));
                        }
                    } else if (updateEvent.event_times.start_date || updateEvent.event_times.end_date) {
                        errors.push(new ValidationError(`Event at index ${index} has an incomplete event time. Include both start and end dates.`));
                    }
                    updateEvent.event_times.timezone = updateEvent.event_times.timezone?.trim();
                }
                if (updateEvent.location) {
                    updateEvent.location.address = updateEvent.location.address?.trim() || "";
                    updateEvent.location.city = updateEvent.location.city?.trim() || "";
                    updateEvent.location.state = updateEvent.location.state?.trim() || "";
                    updateEvent.location.zip_code = updateEvent.location.zip_code?.trim() || "";
                    if (updateEvent.location.coordinates) {
                        if (!isValidCoordinate(
                            updateEvent.location.coordinates.latitude,
                            updateEvent.location.coordinates.longitude
                        )) {
                            errors.push(new ValidationError(`Event at index ${index} has invalid coordinates`));
                        }
                    }
                }
                if (updateEvent.ticket_tiers) {
                    updateEvent.ticket_tiers = updateEvent.ticket_tiers?.map((tier) => {
                        if (tier.id) {
                            errors.push(new ValidationError(`Ticket tier id ${tier.id} is not allowed to be updated`));
                        }
                        if (tier.name) {
                            tier.name = tier.name?.trim() || "";
                        }
                        if (tier.description) {
                            tier.description = tier.description?.trim() || "";
                        }
                        if (tier.price) {
                            if (tier.price < 0 || !Number.isInteger(tier.price)) {
                                errors.push(new ValidationError(`Ticket tier price ${tier.price} is not allowed to be updated`));
                            }
                        }
                        if (tier.capacity) {
                            if (tier.capacity < 0 || !Number.isInteger(tier.capacity)) {
                                errors.push(new ValidationError(`Ticket tier capacity ${tier.capacity} is not allowed to be updated`));
                            }
                        }
                        if (tier.number_remaining) {
                            if (tier.number_remaining < 0 || !Number.isInteger(tier.number_remaining)) {
                                errors.push(new ValidationError(`Ticket tier number remaining ${tier.number_remaining} is not allowed to be updated`));
                            }
                        }                    
                        if (tier.sales_window.duration < 0 || !Number.isInteger(tier.sales_window.duration)) {
                            errors.push(new ValidationError(`Ticket tier sales window duration must be non-negative integers`));
                        }
                        tier.sales_window.timezone = tier.sales_window.timezone?.trim() || "";
                        return tier
                    });
                }
                return updateEvent;
            });

            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }

            return cleanedUpdateEvents;
        }
    }



    //TODO: go over service interactions
    //TODO: do ticket tier changing differently because logic to make sure no overlap is needed

    /**
     * Search for events by name
     * @param searchText - The text to search for in name and description
     * @param communityId - The optional ID of the community to search for the event by
     * @returns The event found
     */
    async findByText(searchText: string, communityId?: string) {
        return eventRepository.findByNameOrDescription(searchText, communityId ? new mongoose.Types.ObjectId(communityId) : undefined);
    }

    /**
     * Get all events for a community
     * @param communityId - The ID of the community to get events for
     * @returns The events found
     */
    async getCommunityEvents(communityId: string): Promise<Event[]> {
        return eventRepository.findByCommunity(new mongoose.Types.ObjectId(communityId));
    }

    /**
     * Add Event Ticket Tier
     * @param eventId - The ID of the event to add the ticket tier to
     * @param ticketTier - The new ticket tier for the event
     * @returns The updated event
     */
    async addEventTicketTiers(eventId: string, ticketTiers: TicketTier[]): Promise<Event> {
        const event = await eventRepository.findById(new mongoose.Types.ObjectId(eventId));
        if (!event) {
            throw new Error(`Event ${eventId} not found`);
        }
        event.ticket_tiers.push(...ticketTiers);
        await event.save();
        return event;
    }

    /**
     * Remove Event Ticket Tier
     * @param eventId - The ID of the event to remove the ticket tier from
     * @param ticketTierId - The ID of the ticket tier to remove
     * @returns The updated event
     */
    async removeEventTicketTier(eventId: string, ticketTierId: string): Promise<Event> {
        const event = await eventRepository.findById(new mongoose.Types.ObjectId(eventId));
        if (!event) {
            throw new Error(`Event ${eventId} not found`);
        }
        event.ticket_tiers = event.ticket_tiers.filter(tier => tier.id !== ticketTierId);
        await event.save();
        return event;
    }

    /**
     * Add Ticket Sales to Event
     * @param eventId - The ID of the event to add the ticket sales to
     * @param ticketSaleIds - The IDs of the ticket sales to add to the event
     * @returns The updated event
     */
    async addTicketSales(eventId: string, ticketSales: TicketSale[]): Promise<Event> {
        const event = await eventRepository.findById(new mongoose.Types.ObjectId(eventId));
        if (!event) {
            throw new Error(`Event ${eventId} not found`);
        }
        event.sales.push(...ticketSales.map(sale => ({
            ticket_sale_id: sale._id,
            contact_id: sale.contact_id,
            status: sale.status,
            ticket_tier_id: sale.ticket_tier_id
        } as Sale)));
        await event.save();
        return event;
    }
}