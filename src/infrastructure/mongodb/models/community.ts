import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';

export enum DomainType {
    UNKNOWN = 'unknown',
    SUBDOMAIN = 'subdomain',
    TOP_LEVEL_DOMAIN = 'top_level_domain',
}

export interface Community extends Document {
    name: string;
    image_url: string | null;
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
    //Date created in milliseconds since epoch, since it is for record keeping
    date_created: number;
    admins: [mongoose.Types.ObjectId];
}

const communitySchema = new Schema<Community>({
    name: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 50,
    },
    image_url: {
        type: String,
        required: true,
        default: null,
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
        type: Number,
        required: true,
        default: Date.now(),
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

// Add text index for name field
communitySchema.index({ name: 'text' });

//We might want to add index for owner in the future
// communitySchema.index({ owner: 1 });

//Potentially add index for location
// db.restaurants.createIndex({ location: "2dsphere" })
// db.neighborhoods.createIndex({ geometry: "2dsphere" })


export const Community = createModel<Community, mongoose.Model<Community>>('Community', communitySchema);