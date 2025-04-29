import mongoose, { Schema, Document } from 'mongoose';
import { IUser } from './user.model';

export interface IEvent extends Document {
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  location: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  organizer: mongoose.Types.ObjectId | IUser;
  capacity: number;
  ticketPrice: number;
  category: string;
  tags: string[];
  status: 'draft' | 'published' | 'cancelled';
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<IEvent>({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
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
    zipCode: {
      type: String,
      required: true,
    },
    country: {
      type: String,
      required: true,
    },
    coordinates: {
      latitude: Number,
      longitude: Number,
    },
  },
  organizer: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  capacity: {
    type: Number,
    required: true,
    min: 1,
  },
  ticketPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  category: {
    type: String,
    required: true,
  },
  tags: [{
    type: String,
    trim: true,
  }],
  status: {
    type: String,
    enum: ['draft', 'published', 'cancelled'],
    default: 'draft',
  },
  isPublic: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Add indexes
eventSchema.index({ startDate: 1, endDate: 1 });
eventSchema.index({ 'location.city': 1, 'location.state': 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ tags: 1 });

// Add instance methods
eventSchema.methods.isUpcoming = function(): boolean {
  return this.startDate > new Date();
};

// Add static methods
eventSchema.statics.findUpcomingEvents = function() {
  return this.find({
    startDate: { $gt: new Date() },
    status: 'published',
  }).sort({ startDate: 1 });
};

// Create and export the model
export const Event = mongoose.models.Event || mongoose.model<IEvent>('Event', eventSchema); 