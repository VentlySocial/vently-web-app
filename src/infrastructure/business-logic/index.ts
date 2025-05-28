import { CommunityService } from './community-service';
import { ContactService } from './contact-service';
import { TicketSaleService } from './ticket-sale-service';
import { EventService } from './event-service';
import { UserService } from './user-service';

export const communityService = new CommunityService();
export const userService = new UserService();
export const eventService = new EventService();
export const contactService = new ContactService();
export const ticketSaleService = new TicketSaleService();