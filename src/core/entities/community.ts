import mongoose from 'mongoose';
import { DomainType } from '../../infrastructure/mongodb/models/community';
import { VentlyObservable } from './base';
import { Location } from '../../infrastructure/mongodb/models/sub-models/location';

export interface CommunityEntity {
    id: string;
    name: string;
    image_url: string | null;
    owner: mongoose.Types.ObjectId;
    location: Location;
    domain: {
        domain: string;
        domain_type: DomainType;
    };
    date_created: Date;
    admins: [mongoose.Types.ObjectId];
}

export type CleanCommunity = VentlyObservable<CommunityEntity>