import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';

export interface Contact extends Document {
    phone_number: string;
    name: {
        first_name: string;
        last_name: string;
    };
    image_id: string | null;
    community_id: mongoose.Types.ObjectId;
    date_created: Date;
    last_active: Date;
    purchases: mongoose.Types.ObjectId[];
    //The source of the contact, e.g. "website", "email", "phone", "social media", etc.
    //add back later or just add data to a spreadsheet for Gargi/Nick
    // source: string;
}

const contactSchema = new Schema<Contact>({
    phone_number: {
        type: String,
        required: true,
        unique: true,
        validate: {
            validator: function(v: string) {
                return /^(\+1)?[- ]?(\d{3})[- ]?(\d{3})[- ]?(\d{4})$/.test(v);
            },
            message: props => `${props.value} is not a valid US phone number. Please use XXX-XXX-XXXX format.`
        }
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
    image_id: {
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
        type: Date,
        required: true,
        default: new Date(),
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
        required: false,
        ref: 'TicketSale',
    }
}, {
    timestamps: true,
});

contactSchema.index({ 
    community_id: 1,
    last_active: -1,
});

//Create and export the model
export const Contact = createModel<Contact, mongoose.Model<Contact>>('Contact', contactSchema);
