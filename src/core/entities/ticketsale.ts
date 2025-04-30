import mongoose from 'mongoose';
import { TicketSaleStatus } from '../../infrastructure/mongodb/models/ticketsale';

export interface TicketSale {
    id: string;
    contactId: mongoose.Types.ObjectId;
    eventId: mongoose.Types.ObjectId;
    ticketTierId: string;
    purchase_info: {
        stripe_id: string;
        purchase_date: Date;
    }
    price: number;
    status: TicketSaleStatus;
}

export type CreateTicketSaleDTO = Omit<TicketSale, 'purchase_info'> & {
  purchase_info: Omit<TicketSale['purchase_info'], 'stripe_id'>;
};
export type UpdateTicketSaleDTO = Partial<CreateTicketSaleDTO>;