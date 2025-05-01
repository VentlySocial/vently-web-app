import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';

// Interface for the User document (what's stored in MongoDB)
export interface User extends Document {
  phone_number: string;
  name: {
    first_name: string;
    last_name: string;
  };
  image_id: string | null;
  date_created: Date;
  communities?: [mongoose.Types.ObjectId];
}

const userSchema = new Schema<User>({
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
    }
  },
  image_id: {
    type: String,
    required: true,
    default: null,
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

// Create and export the model
// Using type assertion to properly type the model with both instance and static methods
// Change to insantiated mongoose.Model<User> if any methods are added to the model
export const User = createModel<User, mongoose.Model<User>>('User', userSchema); 