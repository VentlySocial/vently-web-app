import mongoose, { Schema, Document } from 'mongoose';
import { IUser } from './user.model';
import { IEvent } from './event.model';

export interface ITicket extends Document {
  event: mongoose.Types.ObjectId | IEvent;
  user: mongoose.Types.ObjectId | IUser;
  ticketNumber: string;
  purchaseDate: Date;
  price: number;
  status: 'valid' | 'used' | 'cancelled' | 'refunded';
  qrCode: string;
  createdAt: Date;
  updatedAt: Date;
}

const ticketSchema = new Schema<ITicket>({
  event: {
    type: Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  ticketNumber: {
    type: String,
    required: true,
    unique: true,
  },
  purchaseDate: {
    type: Date,
    default: Date.now,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  status: {
    type: String,
    enum: ['valid', 'used', 'cancelled', 'refunded'],
    default: 'valid',
  },
  qrCode: {
    type: String,
    required: true,
    unique: true,
  },
}, {
  timestamps: true,
});

// Add indexes
ticketSchema.index({ event: 1, user: 1 });
ticketSchema.index({ ticketNumber: 1 }, { unique: true });
ticketSchema.index({ qrCode: 1 }, { unique: true });

// Add instance methods
ticketSchema.methods.isValid = function(): boolean {
  return this.status === 'valid';
};

// Add static methods
ticketSchema.statics.findByEventAndUser = function(eventId: string, userId: string) {
  return this.findOne({ event: eventId, user: userId });
};

// Create and export the model
export const Ticket = mongoose.models.Ticket || mongoose.model<ITicket>('Ticket', ticketSchema); 