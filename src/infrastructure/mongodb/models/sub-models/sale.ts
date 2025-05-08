import { TicketSaleStatus } from "../ticket-sale";
import mongoose from "mongoose";

export interface Sale {
    ticket_sale_id: mongoose.Types.ObjectId;
    contact_id: mongoose.Types.ObjectId;
    name: string;
    status: TicketSaleStatus;
    ticket_tier_id: string;
}