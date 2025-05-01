import mongoose from 'mongoose';
import { Event } from '../models/event';
import { BaseRepository } from './base-repository';

export class EventRepository extends BaseRepository<Event> {
    constructor() {
        super(Event);
    }

    /**
     * Find events by community
     */
    async findByCommunity(communityId: mongoose.Types.ObjectId): Promise<Event[]> {
        await this.ensureConnection();
        return this.model.find({ community: communityId });
    }

    /**
     * Find events by creator
     */
    async findByCreator(creatorId: mongoose.Types.ObjectId): Promise<Event[]> {
        await this.ensureConnection();
        return this.model.find({ creator: creatorId });
    }

    /**
     * Find upcoming events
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