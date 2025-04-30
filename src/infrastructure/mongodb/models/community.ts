import mongoose, { Schema, Document, Model } from 'mongoose';
import { createModel } from './index';

export enum DomainType {
    SUBDOMAIN = 'subdomain',
    TOP_LEVEL_DOMAIN = 'top_level_domain',
}

export interface VentlyCommunity extends Document {
    name: string;
    imageId: string;
    //TODO: add back after MVP
    // arr_range: string;
    // size: number;
    owner: mongoose.Types.ObjectId;
    //TODO: add back after MVP
    // category: string;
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
        //TODO: add back when we have a better idea
        // purchase_details: {
        //     expiration_date: Date;
        //     registrar: string;
        //     id: string;
        // };
    };
    date_created: Date;
    admins: [mongoose.Types.ObjectId];
}

interface VentlyCommunityModel extends Model<VentlyCommunity> {
    findByName(name: string): Promise<VentlyCommunity | null>;
}

const communitySchema = new Schema<VentlyCommunity>({
    name: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 50,
    },
    imageId: {
        type: String,
        required: false,
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    location: {
        address: {
            type: String,
            required: true,
        },
        city: {
            type: String,
            required: true,
        },
        state: {
            type: String,
            required: true,
        },
        zip_code: {
            type: String,
            required: true,
        },
        coordinates: {
            latitude: {
                type: Number,
                required: true,
            },
            longitude: {
                type: Number,
                required: true,
            },
        },
    },
    domain: {
        domain: {
            type: String,
            required: true,
        },
        domain_type: {
            required: true,
            enum: DomainType,
        },
        //TODO: add back when we have a better idea
        // purchase_details: {
        //     expiration_date: Date,
        //     registrar: String,
        // },
    },
    date_created: {
        type: Date,
        required: true,
        default: Date.now,
    },
    admins: {
        type: [mongoose.Schema.Types.ObjectId],
        required: true,
        ref: 'User',
        validate: {
            validator: function(v: mongoose.Types.ObjectId[]) {
                return v.length > 0;
            },
            message: 'At least one admin is required',
        },
    },
}, { timestamps: true });

communitySchema.statics.findByName = function(name: string) {
    return this.findOne({ name });
};

export const Community = createModel<VentlyCommunity, VentlyCommunityModel>('Community', communitySchema, 'communities');