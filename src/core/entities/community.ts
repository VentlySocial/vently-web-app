import mongoose from 'mongoose';
import { DomainType } from '../../infrastructure/mongodb/models/community';
import { VentlyObservable } from './base';

export interface Community {
    id: string;
    name: string;
    imageId: string;
    owner: mongoose.Types.ObjectId;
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
    domain: {
        domain: string;
        domain_type: DomainType;
    };
    date_created: Date;
    admins: [mongoose.Types.ObjectId];
}

export type CleanCommunity = VentlyObservable<Community>