import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';
import { TicketSaleStatus } from './ticketsale';

export enum EventStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  CANCELLED = 'cancelled',
}

export interface Event extends Document {
  community_id: mongoose.Types.ObjectId;
  name: string;
  image_id: string;
  description: string;
  event_times: {
    //Date object will include day and time
    start_date: Date;
    end_date: Date;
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
  image_id: {
    type: String,
    required: false,
  },
  description: {
    type: String,
    required: true,
    min_length: 1,
    max_length: 500,
  },
  event_times: {
    start_date: {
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
//Will need to get all events for a community and then filter by status, then filter by end date and sort by start date
eventSchema.index({ 
  community_id: 1, 
  status: 1, 
  'event_times.end_date': -1,
  'event_times.start_date': 1 
});

// Create and export the model
export const Event = createModel<Event, mongoose.Model<Event>>('Event', eventSchema); 