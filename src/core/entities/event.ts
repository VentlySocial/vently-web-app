import mongoose from 'mongoose';
import { EventStatus } from '../../infrastructure/mongodb/models/event';
import { TicketSaleStatus } from '../../infrastructure/mongodb/models/ticketsale';
export interface Event {
    id: string;
    communityId: mongoose.Types.ObjectId;
    name: string;
    imageId: string;
    description: string;
    event_times: {
        date: Date;
        duration: number;
        timezone: string;
    };
    status: EventStatus;
    location: {
        address: string;
        city: string;
        state: string;
        zip_code: string;
        coordinates: {
            latitude: number;
            longitude: number;
        };
    };
    ticket_tiers: {
        id: string;
        name: string;
        description: string;
        price: number | null;
        capacity: number | null;
        number_remaining: number | null;
        sales_window: {
            date: Date;
            duration: number;
            timezone: string;
        };
    }[];
    sales: {
        ticket_sale_id: mongoose.Types.ObjectId;
        contact_id: mongoose.Types.ObjectId;
        name: string;
        status: TicketSaleStatus;
        ticket_tier_id: string;
    }[];
}

export type CreateEventDTO = Omit<Event, 'id' | 'status' | 'sales'>;
export type UpdateEventDTO = Partial<CreateEventDTO>;