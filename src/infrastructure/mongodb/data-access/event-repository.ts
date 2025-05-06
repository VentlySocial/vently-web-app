import mongoose from 'mongoose';
import { Event } from '../models/event';
import { BaseRepository } from './base-repository';

export class EventRepository extends BaseRepository<Event> {
    constructor() {
        super(Event);
    }

    /**
     * Find events by community
     * @param communityId - The ID of the community to find events by
     * @returns The events found
     */
    async findByCommunity(communityId: mongoose.Types.ObjectId): Promise<Event[]> {
        await this.ensureConnection();
        return this.model.find({ community: communityId });
    }

    /**
     * Find events by creator
     * @param creatorId - The ID of the creator to find events by
     * @returns The events found
     */
    async findByCreator(creatorId: mongoose.Types.ObjectId): Promise<Event[]> {
        await this.ensureConnection();
        return this.model.find({ creator: creatorId });
    }

    /**
     * Find upcoming events
     * @param limit - The number of events to return
     * @returns The events found
     */
    async findUpcoming(limit: number = 10): Promise<Event[]> {
        await this.ensureConnection();
        const now = new Date();
        return this.model.find({ date: { $gte: now } })
        .sort({ date: 1 })
        .limit(limit);
    }

    /**
     * Add an attendee to an event
     * @param eventId - The ID of the event to add the attendee to
     * @param userId - The ID of the user to add to the event
     * @returns The updated event
     */
    async addAttendee(eventId: string, userId: mongoose.Types.ObjectId): Promise<Event | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
        eventId,
        { $addToSet: { attendees: userId } },
        { new: true }
        );
    }

    /**
     * Remove an attendee from an event
     */
    async removeAttendee(eventId: string, userId: mongoose.Types.ObjectId): Promise<Event | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(
        eventId,
        { $pull: { attendees: userId } },
        { new: true }
        );
    }

    //TODO: add presave hook to calculate end date
}

// Export a singleton instance
export const eventRepository = new EventRepository(); 