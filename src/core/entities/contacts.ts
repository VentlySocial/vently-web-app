import mongoose from 'mongoose';
import { VentlyObservable } from './base';
import { ContactStatus } from '@/infrastructure/mongodb/models/contact';

export interface ContactEntity {
    id: string;
    phone_number: string;
    name: {
        first_name: string;
        last_name: string;
    };
    image_url: string | null;
    community_id: mongoose.Types.ObjectId;
    date_created: number;
    last_active: Date;
    purchases: mongoose.Types.ObjectId[];
    //REAME: not sure what source is
    // source: string;
    active: boolean;
    status: ContactStatus;
}

export type CleanContact = VentlyObservable<ContactEntity>