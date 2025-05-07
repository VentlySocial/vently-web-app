import mongoose from 'mongoose';
import { EventStatus } from '../../infrastructure/mongodb/models/event';
import { TicketTier } from '../../infrastructure/mongodb/models/sub-models/ticket-tier';
import { Location } from '../../infrastructure/mongodb/models/sub-models/location';
import { Sale } from '../../infrastructure/mongodb/models/sub-models/sale';
import { VentlyObservable } from './base';

export interface EventEntity {
    id: string;
    community_id: mongoose.Types.ObjectId;
    name: string;
    image_url: string;
    description: string;
    event_times: {
        start_date: Date;
        end_date: Date;
        timezone: string;
    };
    status: EventStatus;
    location: Location;
    ticket_tiers: TicketTier[];
    sales: Sale[];
}

export type CleanEvent = VentlyObservable<EventEntity>
