import mongoose, { Schema, Document } from 'mongoose';
import { createModel } from './index';

export enum TicketSaleStatus {
  UNKNOWN = 'unknown',
  ACTIVE = 'active',
  REDEEMED = 'redeemed',
  REFUNDED = 'refunded',
}

export interface  TicketSale extends Document {
  contact_id: mongoose.Types.ObjectId;
  event_id: mongoose.Types.ObjectId;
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
      default: Date.now(),
    },
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  status: {
    type: String,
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

// Create and export the model
export const TicketSale = createModel<TicketSale, mongoose.Model<TicketSale>>('TicketSale', ticketSaleSchema); 