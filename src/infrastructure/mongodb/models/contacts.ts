import mongoose, { Schema, Document, Model } from 'mongoose';

export interface VentlyContact extends Document {
    phone_number: string;
    name: {
        firstName: string;
        lastName: string;
    };
    imageId?: string;
    communityId: mongoose.Types.ObjectId;
    date_created: Date;
    last_active: Date;
    purchases: mongoose.Types.ObjectId[];
    //REAME: not sure what source is
    source: string;
}

interface VentlyContactModel extends Model<VentlyContact> {
    findByPhoneNumber(phone: string): Promise<VentlyContact | null>;
}

const contactSchema = new Schema<VentlyContact>({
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
        firstName: {
            type: String,
            required: true,
            minlength: 1,
            maxlength: 20,
        },
        lastName: {
            type: String,
            required: true,
            minlength: 1,
            maxlength: 20,
        },
    },
    imageId: {
        type: String,
        required: false,
    },
    communityId: {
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
})


//Add static methods
contactSchema.statics.findByPhoneNumber = function(phone: string, communityId: mongoose.Types.ObjectId) {
    return this.findOne({ phone_number: phone, communityId: communityId });
};

// Add index on communityId for faster lookups by community
contactSchema.index({ communityId: 1 });

//Create and export the model
export const Contact = (mongoose.models.Contact as VentlyContactModel) || mongoose.model<VentlyContact, VentlyContactModel>('Contact', contactSchema);
