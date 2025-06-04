import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';

export enum TicketSaleStatus {
  UNKNOWN = 'unknown',
  ACTIVE = 'active',
  REDEEMED = 'redeemed',
  REFUNDED = 'refunded',
}

export interface TicketSale extends Document {
  contact_id: mongoose.Types.ObjectId;
  event_id: mongoose.Types.ObjectId;
  //May want to track community_id here as well?
  //we track the sale id in the contact and well as the event, so may be redundant
  //since those are already linked to a community
  ticket_tier_id: string;
  purchase_info: {
    stripe_id: string;
    purchase_date: number;
  }
  //in cents
  price: number;
  status: TicketSaleStatus;
}

const ticketSaleSchema = new Schema<TicketSale>({
  contact_id: {
    type: Schema.Types.ObjectId,
    ref: 'Contact',
    required: true,
  },
  event_id: {
    type: Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  ticket_tier_id: {
    type: String,
    required: true,
  },
  purchase_info: {
    stripe_id: {
      type: String,
      required: true,
    },
    purchase_date: {
      type: Number,
      required: true,
      default: () => Date.now(),
      validate: {
        validator: function(value: number) {
          return Number.isInteger(value);
        },
        message: 'Purchase date must be an integer',
      },
    },
  },
  price: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
    validate: {
      validator: function(value: number) {
        return Number.isInteger(value);
      },
      message: 'Price must be an integer',
    },
  },
  status: {
    type: String,
    required: true,
    enum: TicketSaleStatus,
    default: TicketSaleStatus.UNKNOWN,
  },
}, {
  timestamps: true,
});

// Add indexes
// Sort by the Event ID and contact
ticketSaleSchema.index({ event_id: -1, ticket_tier_id: 1, contact_id: 1 });
// Sort by the event ID and by status
ticketSaleSchema.index({ event_id: 1, status: 1 });
// Sort by contact ID

// Create and export the model
export const TicketSale = createModel<TicketSale, mongoose.Model<TicketSale>>('TicketSale', ticketSaleSchema); 

export type UpdateTicketSale = {_id: mongoose.Types.ObjectId} & Partial<Omit<TicketSale, 'contact_id' | 'event_id' | 'ticket_tier_id' | 'purchase_info' | 'price' | '_id'>>