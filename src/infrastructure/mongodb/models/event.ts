import mongoose, { Schema, Document, Model } from 'mongoose';
import { createModel } from './index';
export enum TicketSaleStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum EventStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  CANCELLED = 'cancelled',
}

export interface Event extends Document {
  communityId: mongoose.Types.ObjectId
  name: string;
  imageId: string;
  description: string;
  event_times: {
    //Date object will include day and time
    date: Date;
    //Duration in seconds
    duration: number;
    timezone: string;
  };
  status: EventStatus;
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
  ticket_tiers: {
    id: string;
    name: string;
    description: string;
    //Stored in cents, free if null
    price: number | null;
    //Unlimited capacity if null
    capacity: number | null;
    //Number of tickets remaining, null if unlimited
    number_remaining: number | null;
    sales_window: {
      //Date object will include day and time
      date: Date;
      //Duration in seconds
      duration: number;
      timezone: string;
    };
  }[];
  sales: {
    ticket_sale_id: mongoose.Types.ObjectId;
    contact_id: mongoose.Types.ObjectId;
    name: string;
    status: TicketSaleStatus;
    ticket_tier_id: string;
  }[];
}

interface EventModel extends Model<Event> {
  findUpcomingEvents(): Promise<Event[]>;
  findPastEvents(): Promise<Event[]>;
  findDraftEvents(): Promise<Event[]>;
}

const eventSchema = new Schema<Event>({
  communityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Community',
  },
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
  description: {
    type: String,
    required: true,
    minlength: 1,
    maxlength: 500,
  },
  event_times: {
    date: {
      type: Date,
      required: true,
    },
    duration: {
      type: Number,
      required: true,
    },
    timezone: {
      type: String,
      required: true,
    },
  },
  status: {
    type: String,
    required: true,
    enum: EventStatus,
    default: EventStatus.DRAFT,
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
  ticket_tiers:[{
      id: {
        type: String,
        required: true,
      },
      name: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 50,
      },
      description: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 500,
      },
      price: {
        type: Number,
        required: false,
        default: null,
        min: 0,
      },
      capacity: {
        type: Number,
        required: false,
        default: null,
        min: 0,
      },
      number_remaining: {
        type: Number,
        required: false,
        default: null,
        min: 0,
      },
      sales_window: {
        date: {
          type: Date,
          required: true,
        },
        duration: {
          type: Number,
          required: true,
        },
        timezone: {
          type: String,
          required: true,
        },
      },
    }],
    sales: [{
      ticket_sale_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'TicketSale',
      },
      contact_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Contact',
      },
      name: {
        type: String,
        required: true,
      },
      status: {
        type: String,
        required: true,
        enum: TicketSaleStatus,
      },
      ticket_tier_id: {
        type: String,
        required: true,
      },
    }],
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
  return this.startDate > Date.now();
};

// Add static methods
eventSchema.statics.findUpcomingEvents = function() {
  return this.find({
    startDate: { $gt: Date.now() },
    status: EventStatus.PUBLISHED,
  }).sort({ startDate: 1 });
};

eventSchema.statics.findPastEvents = function() {
  return this.find({
    startDate: { $lt: Date.now() },
    status: EventStatus.PUBLISHED,
  }).sort({ startDate: -1 });
};

eventSchema.statics.findDraftEvents = function() {
  return this.find({
    status: EventStatus.DRAFT,
  });
};

// Create and export the model
export const Event = createModel<Event, EventModel>('Event', eventSchema); 