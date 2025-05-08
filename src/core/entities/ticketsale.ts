import mongoose from 'mongoose';
import { TicketSaleStatus } from '../../infrastructure/mongodb/models/ticket-sale';
import { VentlyObservable } from './base';

export interface TicketSaleEntity {
    id: string;
    contact_id: mongoose.Types.ObjectId;
    event_id: mongoose.Types.ObjectId;
    ticket_tier_id: string;
    purchase_info: {
        purchase_date: number;
    }
    price: number;
    status: TicketSaleStatus;
}

export type CleanTicketSale = VentlyObservable<Omit<TicketSaleEntity, 'purchase_info'> & {
  purchase_info: Omit<TicketSaleEntity['purchase_info'], 'stripe_id'>;
}>