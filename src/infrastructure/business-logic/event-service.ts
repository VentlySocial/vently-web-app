import { eventRepository } from '../mongodb/data-access/event-repository';
import { communityRepository } from '../mongodb/data-access/community-repository';
import mongoose from 'mongoose';

export class EventService {
    async createEvent(
        title: string,
        description: string,
        date: Date,
        location: string,
        communityId: string,
        creatorId: string,
        imageId?: string
    ) {
        try {
        // Verify community exists
        const community = await communityRepository.findById(communityId);
        if (!community) {
            throw new Error('Community not found');
        }

        // Create new event
        const event = await eventRepository.create({
            title,
            description,
            date,
            location,
            community: new mongoose.Types.ObjectId(communityId),
            creator: new mongoose.Types.ObjectId(creatorId),
            imageId,
            attendees: [new mongoose.Types.ObjectId(creatorId)],
            date_created: new Date()
        });

        return event;
        } catch (error) {
        console.error('Error creating event:', error);
        throw error;
        }
    }

    async getEventDetails(eventId: string) {
        return eventRepository.findById(eventId);
    }

    async updateEvent(
        eventId: string,
        updateData: {
        title?: string;
        description?: string;
        date?: Date;
        location?: string;
        imageId?: string;
        }
    ) {
        return eventRepository.updateById(eventId, updateData);
    }

    async addAttendee(eventId: string, userId: string) {
        return eventRepository.addAttendee(eventId, new mongoose.Types.ObjectId(userId));
    }

    async removeAttendee(eventId: string, userId: string) {
        return eventRepository.removeAttendee(eventId, new mongoose.Types.ObjectId(userId));
    }

    async getEventAttendees(eventId: string) {
        const event = await eventRepository.findById(eventId);
        if (!event || !event.attendees || event.attendees.length === 0) {
        return [];
        }
        
        // This would require a user repository method to find users by IDs
        // For now, we'll just return the IDs
        return event.attendees;
    }

    async getCommunityEvents(communityId: string) {
        return eventRepository.findByCommunity(new mongoose.Types.ObjectId(communityId));
    }

    async getUpcomingEvents(limit: number = 10) {
        return eventRepository.findUpcoming(limit);
    }

    async deleteEvent(eventId: string) {
        return eventRepository.deleteById(eventId);
    }
}

export const eventService = new EventService(); 