import { communityService, userService, eventService, ticketSaleService, contactService } from "../../business-logic/index";
import { connectToDatabase } from "../mongo-db-connection";
import mongoose from "mongoose";


export async function testServices() {
    try {
        await connectToDatabase();
        console.log('Connected to database');

        const communities = await communityService.getItems();
        console.log('Communities:', communities);

        const users = await userService.getItems();
        console.log('Users:', users);

        const events = await eventService.getItems();
        console.log('Events:', events);

        const ticketSales = await ticketSaleService.getItems();
        console.log('Ticket Sales:', ticketSales);

        const contacts = await contactService.getItems();
        console.log('Contacts:', contacts);

        const updatedCommunities = await communityService.updateItems([{
            _id: communities[0]._id as mongoose.Types.ObjectId,
            admins: [...communities[0].admins, users[1]._id as mongoose.Types.ObjectId]
        }]);
        console.log('Updated Communities:', updatedCommunities);
        
    } catch (error) {
        console.error('Error testing services:', error);
        throw error;
    }
}