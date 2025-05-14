import { EventRepository, eventRepository } from '../mongodb/data-access/event-repository';
import mongoose from 'mongoose';
import { UpdateEvent, Event, EventStatus } from '../mongodb/models/event';
import { BaseService, ValidationError } from './base-service';
import { TicketTier } from '../mongodb/models/sub-models/ticket-tier';
import { communityRepository } from '../mongodb/data-access/community-repository';
import { isValidCoordinate } from '../utils/longitudeLatitude';

export class EventService extends BaseService<Event, UpdateEvent, EventRepository> {

    constructor() {
        super(Event, eventRepository);
        
        this.cleanCreate = async (createEvents: Event[]): Promise<Event[]> => {
            const errors: ValidationError[] = [];
            
            const cleanedEvents: Event[] = [];
            createEvents.forEach((createEvent, index) => {
                
                if (!createEvent.name) {
                    errors.push(new ValidationError(`Event at index ${index} has no name`));
                } else {
                    createEvent.name = createEvent.name.trim();
                }
                
                createEvent.image_url = createEvent.image_url?.trim() || null;
                
                createEvent.description = createEvent.description?.trim() || "";
                
                if (!createEvent.event_times) {
                    errors.push(new ValidationError(`Event at index ${index} has no event times`));
                } else {
                    if (!createEvent.event_times.start_date) {
                        errors.push(new ValidationError(`Event at index ${index} has no start date`));
                    }
                    if (!createEvent.event_times.end_date) {
                        errors.push(new ValidationError(`Event at index ${index} has no end date`));
                    }
                    if (createEvent.event_times.start_date && createEvent.event_times.end_date && createEvent.event_times.start_date > createEvent.event_times.end_date) {
                        errors.push(new ValidationError(`Event at index ${index} has a start date after the end date`));
                    }
                    if (!createEvent.event_times.timezone) {
                        errors.push(new ValidationError(`Event at index ${index} has no timezone`));
                    }
                }
                
                if (!createEvent.status) {
                    errors.push(new ValidationError(`Event at index ${index} has no status`));
                } else if (!Object.values(EventStatus).includes(createEvent.status)) {
                    errors.push(new ValidationError(`Event at index ${index} has an invalid status`));
                }
                
                if (!createEvent.location) {
                    errors.push(new ValidationError(`Event at index ${index} has no location`));
                } else {
                    if (!createEvent.location.address) {
                        errors.push(new ValidationError(`Event at index ${index} has no address`));
                    } else {
                        createEvent.location.address = createEvent.location.address.trim();
                    }
                    if (!createEvent.location.city) {
                        errors.push(new ValidationError(`Event at index ${index} has no city`));
                    } else {
                        createEvent.location.city = createEvent.location.city.trim();
                    }
                    if (!createEvent.location.state) {
                        errors.push(new ValidationError(`Event at index ${index} has no state`));
                    } else {
                        createEvent.location.state = createEvent.location.state.trim();
                    }
                    if (!createEvent.location.zip_code) {
                        errors.push(new ValidationError(`Event at index ${index} has no zip code`));
                    } else {
                        createEvent.location.zip_code = createEvent.location.zip_code.trim();
                    }
                    if (!createEvent.location.coordinates) {
                        errors.push(new ValidationError(`Event at index ${index} has no coordinates`));
                    } else {
                        if (!isValidCoordinate(createEvent.location.coordinates.latitude, createEvent.location.coordinates.longitude)) {
                            errors.push(new ValidationError(`Event at index ${index} has invalid coordinates`));
                        }
                    }
                }
                
                // Validate ticket tiers if present
                if (createEvent.ticket_tiers && createEvent.ticket_tiers.length > 0) {
                    createEvent.ticket_tiers.forEach((tier, tierIndex) => {
                        if (!tier.id) {
                            tier.id = new mongoose.Types.ObjectId().toString();
                        }
                        if (!tier.name) {
                            errors.push(new ValidationError(`Event at index ${index} has a ticket tier at index ${tierIndex} with no name`));
                        } else {
                            tier.name = tier.name.trim();
                        }
                        if (!tier.description) {
                            errors.push(new ValidationError(`Event at index ${index} has a ticket tier at index ${tierIndex} with no description`));
                        } else {
                            tier.description = tier.description.trim();
                        }
                        if (tier.price) {
                            if (tier.price < 0) {
                                errors.push(new ValidationError(`Event at index ${index} has a ticket tier at index ${tierIndex} with a negative price`));
                            }
                        } else {
                            tier.price = 0;
                        }
                        if (tier.capacity) {
                            if (tier.capacity < 0) {
                                errors.push(new ValidationError(`Event at index ${index} has a ticket tier at index ${tierIndex} with a negative capacity`));
                            }
                        } else {
                            tier.capacity = null;
                        }
                        if (tier.number_remaining) {
                            if (tier.number_remaining < 0) {
                                errors.push(new ValidationError(`Event at index ${index} has a ticket tier at index ${tierIndex} with a negative number remaining`));
                            }
                        } else {
                            tier.number_remaining = tier.capacity;
                        }
                        if (!tier.sales_window) {
                            errors.push(new ValidationError(`Event at index ${index} has a ticket tier at index ${tierIndex} with no sales window`));
                        } else {
                            if (!tier.sales_window.date) {
                                errors.push(new ValidationError(`Event at index ${index} has a ticket tier at index ${tierIndex} with no sales window date`));
                            }
                            if (!tier.sales_window.duration) {
                                errors.push(new ValidationError(`Event at index ${index} has a ticket tier at index ${tierIndex} with no sales window duration`));
                            }
                            if (!tier.sales_window.timezone) {
                                errors.push(new ValidationError(`Event at index ${index} has a ticket tier at index ${tierIndex} with no sales window timezone`));
                            } else {
                                tier.sales_window.timezone = tier.sales_window.timezone.trim();
                            }
                        }
                    });
                }
                
                cleanedEvents.push(createEvent);
            });
            
            // Check for missing references
            await Promise.all(cleanedEvents.map(async (event, index) => {
                // Check if community exists
                const missingCommunityIds = await communityRepository.missingIds([event.community_id]);
                if (missingCommunityIds.length > 0) {
                    errors.push(new ValidationError(`Event at index ${index} has an invalid community id`));
                }
            }));
            
            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }
            
            return cleanedEvents;
        }

        this.cleanUpdate = async (updateEvents: UpdateEvent[]): Promise<UpdateEvent[]> => {
            const errors: ValidationError[] = [];
            
            const cleanedUpdateEvents = await Promise.all(updateEvents.map(async (updateEvent) => {
                const currentEvent = await eventRepository.findById(updateEvent.id);
                if (!currentEvent) {
                    errors.push(new ValidationError(`Event with id ${updateEvent.id} not found`));
                }
                if (updateEvent.name) {
                    updateEvent.name = updateEvent.name.trim();
                }
                if (updateEvent.image_url) {
                    updateEvent.image_url = updateEvent.image_url.trim() || null;
                }
                if (updateEvent.description) {
                    updateEvent.description = updateEvent.description.trim();
                }
                if (updateEvent.event_times) {
                    if (updateEvent.event_times.timezone) {
                        updateEvent.event_times.timezone = updateEvent.event_times.timezone.trim();
                    }
                    if (updateEvent.event_times.start_date && updateEvent.event_times.end_date && updateEvent.event_times.start_date > updateEvent.event_times.end_date) {
                        errors.push(new ValidationError(`UpdateEvent with id ${updateEvent.id} has a start date after the end date`));
                    } else if (currentEvent && updateEvent.event_times.start_date && updateEvent.event_times.start_date > currentEvent.event_times.end_date) {
                        errors.push(new ValidationError(`UpdateEvent with id ${updateEvent.id} has a start date after the current end date`));
                    } else if (currentEvent && updateEvent.event_times.end_date && updateEvent.event_times.end_date < currentEvent.event_times.start_date) {
                        errors.push(new ValidationError(`UpdateEvent with id ${updateEvent.id} has an end date before the current start date`));
                    }
                }
                if (updateEvent.status) {
                    if (!Object.values(EventStatus).includes(updateEvent.status)) {
                        errors.push(new ValidationError(`UpdateEvent with id ${updateEvent.id} has an invalid status`));
                    }
                }
                if (updateEvent.location) {
                    if (updateEvent.location.address) {
                        updateEvent.location.address = updateEvent.location.address.trim();
                    }
                    if (updateEvent.location.city) {
                        updateEvent.location.city = updateEvent.location.city.trim();
                    }
                    if (updateEvent.location.state) {
                        updateEvent.location.state = updateEvent.location.state.trim();
                    }
                    if (updateEvent.location.zip_code) {
                        updateEvent.location.zip_code = updateEvent.location.zip_code.trim();
                    }
                    if (updateEvent.location.coordinates) {
                        if (!isValidCoordinate(updateEvent.location.coordinates.latitude, updateEvent.location.coordinates.longitude)) {
                            errors.push(new ValidationError(`Event at with id ${updateEvent.id} has invalid coordinates`));
                        }
                    }
                }
                return updateEvent;
            }));

            if (errors.length > 0) {
                const errorMessages = errors.map(e => e.message).join(';\n');
                throw new ValidationError(`Validation failed: ${errorMessages}`);
            }

            return Promise.resolve(cleanedUpdateEvents);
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
    async addEventTicketTier(eventId: string, ticketTier: TicketTier): Promise<Event> {
        ticketTier.id = new mongoose.Types.ObjectId().toString();
        const event = await eventRepository.findById(new mongoose.Types.ObjectId(eventId));
        if (!event) {
            throw new Error(`Event ${eventId} not found`);
        }
        event.ticket_tiers.push(ticketTier);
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
}

export const eventService = new EventService(); 