import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';
import { TicketSaleStatus } from './ticket-sale';
import { Location } from './sub-models/location';
import { TicketTier } from './sub-models/ticket-tier';
import { Sale } from './sub-models/sale';
import { v4 as uuidv4, validate as uuidValidate } from 'uuid';

export enum EventStatus {
  //if unitialized, we can default to unknown
  UNKNOWN = 'unknown',
  DRAFT = 'draft',
  PUBLISHED = 'published',
}

export interface Event extends Document {
  community_id: mongoose.Types.ObjectId;
  name: string;
  image_url: string | null;
  description: string;
  event_times: {
    //Date object will include day and time
    start_date: Date;
    end_date: Date;
    timezone: string;
  };
  status: EventStatus;
  location: Location;
  ticket_tiers: TicketTier[];
  sales: Sale[];
}

const eventSchema = new Schema<Event>({
  community_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Community',
  },
  name: { 
    type: String,
    required: true,
    min_length: 1,
    max_length: 50,
  },
  image_url: {
    type: String,
    required: false,
    default: null,
  },
  description: {
    type: String,
    required: true,
    min_length: 1,
    max_length: 500,
    default: "",
  },
  event_times: {
    start_date: {
      type: Date,
      required: true,
    },
    end_date: {
      type: Date,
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
    default: EventStatus.UNKNOWN,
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
  ticket_tiers: {
    type: [{
      id: {
        type: String,
        required: true,
        default: () => uuidv4(),
        validate: {
          validator: (v: string) => { uuidValidate(v) },
          message: 'ID must be made with v4 from uuid',
        },
      },
      name: {
        type: String,
        required: false,
        minlength: 0,
        maxlength: 50,
        default: "",
      },
      description: {
        type: String,
        required: false,
        minlength: 0,
        maxlength: 500,
        default: "",
      },
      sold: {
        type: Number,
        required: true,
        default: 0,
        min: 0,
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
    default: [],
    required: false,
  },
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
//Will need to get all events for a community and then filter by status, then filter by end date and sort by start date
eventSchema.index({ 
  community_id: 1, 
  status: 1, 
  'event_times.end_date': -1,
  'event_times.start_date': 1 
});

eventSchema.index({
  name: 'text',
  description: 'text',
});

// to ensure ticket_tier.id uniqueness while allowing for empty ticket_tiers array
eventSchema.index({ 
  'ticket_tiers.id': 1 
}, { 
  unique: true,
  partialFilterExpression: { 
    'ticket_tiers': { $exists: true, $ne: [] }  // Only apply when ticket_tiers exists and is not empty
  }
});

// Create and export the model
export const Event = createModel<Event, mongoose.Model<Event>>('Event', eventSchema); 

export type UpdateEvent = {
  _id: mongoose.Types.ObjectId;
} & Partial<Omit<Event, 'community_id' | 'sales' | '_id' | 'ticket_tiers'>>