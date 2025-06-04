import { User, Community, Event, TicketSale, Contact, EventStatus, ContactStatus, TicketSaleStatus } from '../models';
import { DomainType, CommunityStatus } from '../models/community';
import { userService, communityService, eventService, contactService, ticketSaleService } from '../../business-logic/index';
import mongoose from 'mongoose';
import { connectToDatabase } from '../mongo-db-connection';
import { v4 } from 'uuid';

export async function createMockData() {
    try {
        // Ensure database connection
        await connectToDatabase();
        
        // Clear existing data
        await Promise.all([
            User.deleteMany({}),
            Community.deleteMany({}),
            Event.deleteMany({}),
            TicketSale.deleteMany({}),
            Contact.deleteMany({})
        ]);
        
        console.log('Cleared existing data');

        // Create mock users
        const users = await userService.createItems([
            {
                phone_number: '+16505564141',
                name: {
                    first_name: 'Brian',
                    last_name: 'Hamacheck'
                },
                date_created: Date.now(),
                communities: [] // Will be populated after community creation
            },
            {
                phone_number: '+16692049364',
                name: {
                    first_name: 'Aaron',
                    last_name: 'Lee'
                },
                date_created: Date.now(),
                communities: [] // Will be populated after community creation
            }
        ] as unknown as User[]);
        console.log('Created mock users', users);

        const communities = await communityService.createItems([
            {
                name: 'Vently',
                owner: users[0]._id,    
                location: {
                    address: '478 Dymond Ct',
                    city: 'Palo Alto',
                    state: 'CA',
                    zip_code: '94306',
                    coordinates: {
                        latitude: 37.42857113789194,
                        longitude: -122.12865206931156
                    }
                },
                domain: {
                    domain: 'vently.com',
                    domain_type: DomainType.TOP_LEVEL_DOMAIN
                },
                date_created: Date.now(),
                admins: [],
                status: CommunityStatus.ACTIVE
            }
        ] as unknown as Community[]);
        console.log('Created mock communities', communities);

        const updatedUsers = await userService.getItems();
        console.log('Updated users', updatedUsers);

        // Create mock events
        const events = await eventService.createItems([
            {
                community_id: communities[0]._id as mongoose.Types.ObjectId,
                name: 'Tech Conference 2024',
                image_url: null,
                description: 'Annual technology conference',
                event_times: {
                    start_date: new Date('2024-06-01T09:00:00Z'),
                    end_date: new Date('2024-06-03T17:00:00Z'),
                    timezone: 'America/Los_Angeles'
                },
                status: EventStatus.PUBLISHED,
                location: {
                    address: '789 Conference Center',
                    city: 'San Francisco',
                    state: 'CA',
                    zip_code: '94105',
                    coordinates: {
                        latitude: 37.7749,
                        longitude: -122.4194
                    }
                },
                ticket_tiers: [
                    {
                        id: 'vip-pass',
                        name: 'VIP Pass',
                        description: 'Full access to all events',
                        price: 49900, // $499.00
                        capacity: 100,
                        number_remaining: 100,
                        sold: 0,
                        sales_window: {
                            date: new Date('2024-01-01T00:00:00Z'),
                            duration: 15552000, // 6 months in seconds
                            timezone: 'America/Los_Angeles'
                        }
                    },
                    {
                        id: 'general-admission',
                        name: 'General Admission',
                        description: 'Standard conference access',
                        price: 19900, // $199.00
                        capacity: 500,
                        number_remaining: 500,
                        sold: 0,
                        sales_window: {
                            date: new Date('2024-01-01T00:00:00Z'),
                            duration: 15552000,
                            timezone: 'America/Los_Angeles'
                        }
                    }
                ],
                sales: []
            },
            {
                community_id: communities[0]._id as mongoose.Types.ObjectId,
                name: 'Tech Conference 2025',
                image_url: null,
                description: 'Annual technology conference 2',
                event_times: {
                    start_date: new Date('2025-06-01T09:00:00Z'),
                    end_date: new Date('2025-06-03T17:00:00Z'),
                    timezone: 'America/Los_Angeles'
                },
                status: EventStatus.PUBLISHED,
                location: {
                    address: '789 Conference Center',
                    city: 'San Francisco',
                    state: 'CA',
                    zip_code: '94105',
                    coordinates: {
                        latitude: 37.7749,
                        longitude: -122.4194
                    }
                },
                ticket_tiers: [
                    {
                        id: 'vip-pass',
                        name: 'VIP Pass',
                        description: 'Full access to all events',
                        price: 49900, // $499.00
                        capacity: 100,
                        number_remaining: 100,
                        sold: 0,
                        sales_window: {
                            date: new Date('2024-01-01T00:00:00Z'),
                            duration: 15552000, // 6 months in seconds
                            timezone: 'America/Los_Angeles'
                        }
                    },
                    {
                        id: 'general-admission',
                        name: 'General Admission',
                        description: 'Standard conference access',
                        price: 19900, // $199.00
                        capacity: 500,
                        number_remaining: 500,
                        sold: 0,
                        sales_window: {
                            date: new Date('2024-01-01T00:00:00Z'),
                            duration: 15552000,
                            timezone: 'America/Los_Angeles'
                        }
                    }
                ],
                sales: []
            },            
            {
                community_id: communities[0]._id as mongoose.Types.ObjectId,
                name: 'Tech Conference 2026',
                image_url: null,
                description: 'Annual technology conference 3',
                event_times: {
                    start_date: new Date('2026-06-01T09:00:00Z'),
                    end_date: new Date('2026-06-03T17:00:00Z'),
                    timezone: 'America/Los_Angeles'
                },
                status: EventStatus.PUBLISHED,
                location: {
                    address: '789 Conference Center',
                    city: 'San Francisco',
                    state: 'CA',
                    zip_code: '94105',
                    coordinates: {
                        latitude: 37.7749,
                        longitude: -122.4194
                    }
                },
                ticket_tiers: [],
                sales: []
            },

        ] as unknown as Event[]);
        console.log('Created mock events', events);
        console.log('Events ticket tiers', events.map(event => event.ticket_tiers));

        // Create mock contacts
        const contacts = await contactService.createItems([
            {
                phone_number: '+16505564141',
                name: {
                    first_name: 'Brian',
                    last_name: 'Hamacheck'
                },
                community_id: communities[0]._id as mongoose.Types.ObjectId,
                status: ContactStatus.ACTIVE
            },
            {
                phone_number: '+16692049364',
                name: {
                    first_name: 'Aaron',
                    last_name: 'Lee'
                },
                community_id: communities[0]._id as mongoose.Types.ObjectId,
                status: ContactStatus.ACTIVE
            }
        ] as unknown as Contact[]);
        console.log('Created mock contacts', contacts);


        // Create mock ticket sales
        const ticketSales = await ticketSaleService.createItems([
            {
                event_id: events[0]._id as mongoose.Types.ObjectId,
                contact_id: contacts[0]._id as mongoose.Types.ObjectId,
                status: TicketSaleStatus.ACTIVE,
                ticket_tier_id: events[0].ticket_tiers[0].id,
                purchase_info: {
                    purchase_date: Date.now(),
                    stripe_id: '1234567890'
                },
                price: 49900,
            },{
                event_id: events[0]._id as mongoose.Types.ObjectId,
                contact_id: contacts[0]._id as mongoose.Types.ObjectId,
                status: TicketSaleStatus.ACTIVE,
                ticket_tier_id: events[0].ticket_tiers[0].id,
                purchase_info: {
                    purchase_date: Date.now(),
                    stripe_id: '1234567890'
                },
                price: 49900,
            },{
                event_id: events[0]._id as mongoose.Types.ObjectId,
                contact_id: contacts[0]._id as mongoose.Types.ObjectId,
                status: TicketSaleStatus.ACTIVE,
                ticket_tier_id: events[0].ticket_tiers[1].id,
                purchase_info: {
                    purchase_date: Date.now(),
                    stripe_id: '1234567890'
                },
                price: 19900,
            },{
                event_id: events[0]._id as mongoose.Types.ObjectId,
                contact_id: contacts[1]._id as mongoose.Types.ObjectId,
                status: TicketSaleStatus.ACTIVE,
                ticket_tier_id: events[0].ticket_tiers[1].id,
                purchase_info: {
                    purchase_date: Date.now(),
                    stripe_id: '1234567890'
                },
                price: 19900,
            },{
                event_id: events[1]._id as mongoose.Types.ObjectId,
                contact_id: contacts[1]._id as mongoose.Types.ObjectId,
                status: TicketSaleStatus.ACTIVE,
                ticket_tier_id: events[1].ticket_tiers[0].id,
                purchase_info: {
                    purchase_date: Date.now(),
                    stripe_id: '1234567890'
                },
                price: 49900,
            },{
                event_id: events[1]._id as mongoose.Types.ObjectId,
                contact_id: contacts[0]._id as mongoose.Types.ObjectId,
                status: TicketSaleStatus.ACTIVE,
                ticket_tier_id: events[1].ticket_tiers[0].id,
                purchase_info: {
                    purchase_date: Date.now(),
                    stripe_id: '1234567890'
                },
                price: 49900,
            },{
                event_id: events[1]._id as mongoose.Types.ObjectId,
                contact_id: contacts[1]._id as mongoose.Types.ObjectId,
                status: TicketSaleStatus.ACTIVE,
                ticket_tier_id: events[1].ticket_tiers[1].id,
                purchase_info: {
                    purchase_date: Date.now(),
                    stripe_id: '1234567890'
                },
                price: 19900,
            },
        ] as unknown as TicketSale[]);
        console.log('Created mock ticket sales', ticketSales);
        const newEvents = await eventService.getItems();
        console.log('New events', newEvents);
        console.log("New event Ticket Tiers", newEvents.map(event => event.ticket_tiers));
        const newContacts = await contactService.getItems();
        console.log('New contacts', newContacts);

        await eventService.addEventTicketTiers((newEvents[0]._id as mongoose.Types.ObjectId).toString(), [{
            id: v4(),
            name: 'Another Ticket Tier',
            description: '',
            price: 5999,
            capacity: 100,
            number_remaining: 100,
            sold: 0,
            sales_window: {
                date: new Date('2024-01-01T00:00:00Z'),
                duration: 15552000,
                timezone: 'America/Los_Angeles'
            }
        }])


        const newEvents2 = await eventService.getItems();
        const newTicketSales = await ticketSaleService.createItems([
            {
                event_id: newEvents2[0]._id as mongoose.Types.ObjectId,
                contact_id: newContacts[0]._id as mongoose.Types.ObjectId,
                status: TicketSaleStatus.ACTIVE,
                ticket_tier_id: newEvents2[0].ticket_tiers[2].id,
                purchase_info: {
                    purchase_date: Date.now(),
                    stripe_id: '1234567890'
                },
                price: 5999,
            },    
            {
                event_id: newEvents2[2]._id as mongoose.Types.ObjectId,
                contact_id: newContacts[0]._id as mongoose.Types.ObjectId,
                status: TicketSaleStatus.ACTIVE,
                ticket_tier_id: newEvents2[2].ticket_tiers[0].id,
                purchase_info: {
                    purchase_date: Date.now(),
                    stripe_id: '1234567890'
                },
                price: 5999,
            },

        ] as unknown as TicketSale[])
        console.log('Created mock ticket sales', newTicketSales);
        const finalEvents = await eventService.getItems();
        console.log("finalEvents", finalEvents);
        console.log("finalEventsTicketTiers", finalEvents.map(event => event.ticket_tiers));

        //Testing adding and removing admins from a community
        console.log('All mock data created');
    } catch (error) {
        console.error('Error creating mock data:\n', error);
        throw error;
    }
}