import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';

export enum ContactStatus {
    UNKNOWN = 'unknown',
    ACTIVE = 'active',
    PENDING = 'pending',
    DELETED = 'deleted',
}

export interface Contact extends Document {
    phone_number: string;
    name: {
        first_name: string;
        last_name: string;
    };
    image_url: string | null;
    community_id: mongoose.Types.ObjectId;
    //Date created in milliseconds since epoch, since it is for record keeping
    date_created: number;
    last_active: Date;
    purchases: mongoose.Types.ObjectId[];
    //The source of the contact, e.g. "website", "email", "phone", "social media", etc.
    //add back later or just add data to a spreadsheet for Gargi/Nick
    // source: string;
    status: ContactStatus;
}

const contactSchema = new Schema<Contact>({
    phone_number: {
        type: String,
        required: true,
        unique: true,
    },
    name: {
        first_name: {
            type: String,
            required: true,
            minlength: 1,
            maxlength: 20,
        },
        last_name: {
            type: String,
            required: true,
            minlength: 1,
            maxlength: 20,
        },
    },  
    image_url: {
        type: String,
        required: true,
        default: null,
    },
    community_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Community',
    },
    date_created: {
        type: Number,
        required: true,
        default: () => Date.now(),
    },
    last_active: {
        type: Date,
        required: true,
        default: function() {
            return this.date_created;
        },
    },
    purchases: {
        type: [mongoose.Schema.Types.ObjectId],
        required: true,
        ref: 'TicketSale',
        default: [],
    },
    status: {
        type: String,
        enum: ContactStatus,
        default: ContactStatus.UNKNOWN,
    },
}, {
    timestamps: true,
});

contactSchema.index({ 
    community_id: 1,
    last_active: -1,
});
contactSchema.index({ 
    phone_number: 1,
});

// Set date_created only on new documents
contactSchema.pre('save', function(next) {
    if (this.isNew) {
        this.date_created = Date.now()
        this.last_active = new Date(this.date_created)
    }
    next();
});

contactSchema.index({
    community_id: 1,
    'name.first_name': 'text',
    'name.last_name': 'text',
});

//Create and export the model
export const Contact = createModel<Contact, mongoose.Model<Contact>>('Contact', contactSchema);

export type UpdateContact = Partial<Omit<Contact, 'community_id' | 'date_created' | 'last_active' | 'purchases'>>