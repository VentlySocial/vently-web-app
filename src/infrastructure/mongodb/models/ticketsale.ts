import mongoose, { Schema, Document, Model } from 'mongoose';
import { createModel } from './index';
export enum TicketSaleStatus {
  VALID = 'valid',
  REDEEMED = 'redeemed',
  REFUNDED = 'refunded',
}

export interface  TicketSale extends Document {
  contactId: mongoose.Types.ObjectId;
  eventId: mongoose.Types.ObjectId;
  ticketTierId: string;
  purchase_info: {
    stripe_id: string;
    purchase_date: Date;
  }
  //in cents
  price: number;
  status: TicketSaleStatus;
}

interface TicketSaleModel extends Model<TicketSale> {
  findByContactIdAndEventId(contactId: string, eventId: string): Promise<TicketSale | null>;
}

const ticketSaleSchema = new Schema<TicketSale>({
  contactId: {
    type: Schema.Types.ObjectId,
    ref: 'Contact',
    required: true,
  },
  eventId: {
    type: Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  ticketTierId: {
    type: String,
    required: true,
  },
  purchase_info: {
    stripe_id: {
      type: String,
      required: true,
    },
    purchase_date: {
      type: Date,
      required: true,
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
    default: TicketSaleStatus.VALID,
  },
}, {
  timestamps: true,
});

// Add indexes
ticketSaleSchema.index({ eventId: 1 });
ticketSaleSchema.index({ contactId: 1 });

// Add instance methods
ticketSaleSchema.methods.isValid = function(): boolean {
  return this.status === TicketSaleStatus.VALID;
};

// Add static methods
ticketSaleSchema.statics.findByContactIdAndEventId = function(contactId: string, eventId: string) {
  return this.findOne({ contactId: contactId, eventId: eventId });
};

// Create and export the model
export const TicketSale = createModel<TicketSale, TicketSaleModel>('TicketSale', ticketSaleSchema); 