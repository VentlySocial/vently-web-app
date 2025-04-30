import mongoose, { Schema, Document, Model } from 'mongoose';

// Interface for the User document (what's stored in MongoDB)
export interface VentlyUser extends Document {
  phone_number: string;
  name: {
    firstName: string;
    lastName: string;
  };
  imageId?: string;
  date_created: Date;
  communities?: [mongoose.Types.ObjectId];
}

// Interface for User model (static methods)
interface VentlyUserModel extends Model<VentlyUser> {
  findByPhoneNumber(phone: string): Promise<VentlyUser | null>;
}

const userSchema = new Schema<VentlyUser>({
  phone_number: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: function(v: string) {
        return /^(\+1)?[- ]?(\d{3})[- ]?(\d{3})[- ]?(\d{4})$/.test(v);
      },
      message: props => `${props.value} i s not a valid US phone number. Please use XXX-XXX-XXXX format.`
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
    }
  },
  imageId: {
    type: String,
    required: false,
  },
  date_created: {
    type: Date,
    required: true,
    default: Date.now
  },
  communities: {
    type: [mongoose.Schema.Types.ObjectId],
    required: true,
    ref: 'Community',
    validate: {
      validator: function(v: mongoose.Types.ObjectId[]) {
        return v.length > 0;
      },
      message: 'At least one community is required'
    }
  },
}, {
  timestamps: true,
});

// Add static methods
userSchema.statics.findByPhoneNumber = function(phone: string) {
  return this.findOne({ phone_number: phone });
};

// Create and export the model
// Using type assertion to properly type the model with both instance and static methods
export const User = (mongoose.models.User as VentlyUserModel) || 
  mongoose.model<VentlyUser, VentlyUserModel>('User', userSchema); 