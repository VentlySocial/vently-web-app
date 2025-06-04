import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';

export enum UserStatus {
  UNKNOWN = 'unknown',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

// Interface for the User document (what's stored in MongoDB)
export interface User extends Document {
  //TODO: make nullable when deactivation is allowed
  phone_number: string;
  name: {
    first_name: string;
    last_name: string;
  };
  image_url: string | null;
  //Date created in milliseconds since epoch, since it is for record keeping
  date_created: number;
  communities: mongoose.Types.ObjectId[];
  status: UserStatus;
}

const userSchema = new Schema<User>({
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
    }
  },
  image_url: {
    type: String,
    required: false,
    default: null,
  },
  date_created: {
    type: Number,
    required: true,
    default: () => Date.now()
  },
  communities: {
    type: [mongoose.Schema.Types.ObjectId],
    required: true,
    ref: 'Community',
  },
  status: {
    type: String,
    required: true,
    enum: UserStatus,
    default: UserStatus.UNKNOWN,
  },
}, {
  timestamps: true,
});

// Add index on communities array
userSchema.index({ communities: 1 });

// Add text index for name fields
userSchema.index({ 
    'name.first_name': 'text',
    'name.last_name': 'text'
});

// Set date_created only on new documents
userSchema.pre('save', function() {
    if (this.isNew) {
        this.date_created = Date.now()
    }
});

// Create and export the model
// Using type assertion to properly type the model with both instance and static methods
// Change to insantiated mongoose.Model<User> if any methods are added to the model
export const User = createModel<User, mongoose.Model<User>>('User', userSchema); 

export type UpdateUser = {_id: mongoose.Types.ObjectId} & Partial<Omit<User, 'date_created' | '_id' | 'status'>>