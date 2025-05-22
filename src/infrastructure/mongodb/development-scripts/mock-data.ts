import { User, Community, Event, TicketSale, Contact, EventStatus, ContactStatus, TicketSaleStatus } from '../models';
import { DomainType, ActiveStatus } from '../models/community';
import { userService, communityService, eventService, contactService, ticketSaleService } from '../../business-logic/index';

export async function createMockData() {
    try {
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
                admins: [users[0]._id],
                activeStatus: ActiveStatus.ACTIVE
            }
        ] as Community[]);
        console.log('Created mock communities', communities);
        // // Create mock communities
        // const communities = await communityService.createItems([
        //     {
        //         name: 'Tech Enthusiasts',
        //         image_url: 'https://example.com/tech.jpg',
        //         owner: users[0]._id,
        //         location: {
        //             address: '123 Tech Street',
        //             city: 'San Francisco',
        //             state: 'CA',
        //             zip_code: '94105',
        //             coordinates: {
        //                 latitude: 37.7749,
        //                 longitude: -122.4194
        //             }
        //         },
        //         domain: {
        //             domain: 'tech-enthusiasts',
        //             domain_type: DomainType.SUBDOMAIN
        //         },
        //         date_created: Date.now(),
        //         admins: [users[0]._id],
        //         activeStatus: ActiveStatus.ACTIVE
        //     },
        //     {
        //         name: 'Art Lovers',
        //         image_url: 'https://example.com/art.jpg',
        //         owner: users[1]._id,
        //         location: {
        //             address: '456 Art Avenue',
        //             city: 'New York',
        //             state: 'NY',
        //             zip_code: '10001',
        //             coordinates: {
        //                 latitude: 40.7128,
        //                 longitude: -74.0060
        //             }
        //         },
        //         domain: {
        //             domain: 'art-lovers',
        //             domain_type: DomainType.SUBDOMAIN
        //         },
        //         date_created: Date.now(),
        //         admins: [users[1]._id],
        //         activeStatus: ActiveStatus.ACTIVE
        //     }
        // ]);
        // console.log('Created mock communities');

        // // Update users with their communities
        // await User.updateMany(
        //     { _id: users[0]._id },
        //     { $set: { communities: [communities[0]._id] } }
        // );
        // await User.updateMany(
        //     { _id: users[1]._id },
        //     { $set: { communities: [communities[1]._id] } }
        // );

        // // Create mock events
        // const events = await Event.create([
        //     {
        //         community_id: communities[0]._id,
        //         name: 'Tech Conference 2024',
        //         image_url: 'https://example.com/tech-conf.jpg',
        //         description: 'Annual technology conference',
        //         event_times: {
        //             start_date: new Date('2024-06-01T09:00:00Z'),
        //             end_date: new Date('2024-06-03T17:00:00Z'),
        //             timezone: 'America/Los_Angeles'
        //         },
        //         status: EventStatus.PUBLISHED,
        //         location: {
        //             address: '789 Conference Center',
        //             city: 'San Francisco',
        //             state: 'CA',
        //             zip_code: '94105',
        //             coordinates: {
        //                 latitude: 37.7749,
        //                 longitude: -122.4194
        //             }
        //         },
        //         ticket_tiers: [
        //             {
        //                 id: 'vip-pass',
        //                 name: 'VIP Pass',
        //                 description: 'Full access to all events',
        //                 price: 49900, // $499.00
        //                 capacity: 100,
        //                 number_remaining: 100,
        //                 sales_window: {
        //                     date: new Date('2024-01-01T00:00:00Z'),
        //                     duration: 15552000, // 6 months in seconds
        //                     timezone: 'America/Los_Angeles'
        //                 }
        //             },
        //             {
        //                 id: 'general-admission',
        //                 name: 'General Admission',
        //                 description: 'Standard conference access',
        //                 price: 19900, // $199.00
        //                 capacity: 500,
        //                 number_remaining: 500,
        //                 sales_window: {
        //                     date: new Date('2024-01-01T00:00:00Z'),
        //                     duration: 15552000,
        //                     timezone: 'America/Los_Angeles'
        //                 }
        //             }
        //         ],
        //         sales: []
        //     }
        // ]);
        // console.log('Created mock events');

        // // Create mock contacts
        // const contacts = await Contact.create([
        //     {
        //         phone_number: '+1234567890',
        //         name: {
        //             first_name: 'John',
        //             last_name: 'Doe'
        //         },
        //         image_url: 'https://example.com/john.jpg',
        //         community_id: communities[0]._id,
        //         date_created: Date.now(),
        //         last_active: new Date(),
        //         purchases: [],
        //         status: ContactStatus.ACTIVE
        //     },
        //     {
        //         phone_number: '+1987654321',
        //         name: {
        //             first_name: 'Jane',
        //             last_name: 'Smith'
        //         },
        //         image_url: 'https://example.com/jane.jpg',
        //         community_id: communities[1]._id,
        //         date_created: Date.now(),
        //         last_active: new Date(),
        //         purchases: [],
        //         status: ContactStatus.ACTIVE
        //     }
        // ]);
        // console.log('Created mock contacts');

        // // Create mock ticket sales
        // const ticketSales = await TicketSale.create([
        //     {
        //         contact_id: contacts[0]._id,
        //         event_id: events[0]._id,
        //         ticket_tier_id: 'vip-pass',
        //         purchase_info: {
        //             stripe_id: 'stripe_123',
        //             purchase_date: Date.now()
        //         },
        //         price: 49900, // $499.00
        //         status: TicketSaleStatus.ACTIVE
        //     },
        //     {
        //         contact_id: contacts[1]._id,
        //         event_id: events[0]._id,
        //         ticket_tier_id: 'general-admission',
        //         purchase_info: {
        //             stripe_id: 'stripe_456',
        //             purchase_date: Date.now()
        //         },
        //         price: 19900, // $199.00
        //         status: TicketSaleStatus.ACTIVE
        //     }
        // ]);
        // console.log('Created mock ticket sales');

        // // Update events with sales
        // await Event.updateOne(
        //     { _id: events[0]._id },
        //     {
        //         $set: {
        //             sales: [
        //                 {
        //                     ticket_sale_id: ticketSales[0]._id,
        //                     contact_id: contacts[0]._id,
        //                     status: TicketSaleStatus.ACTIVE,
        //                     ticket_tier_id: 'vip-pass'
        //                 },
        //                 {
        //                     ticket_sale_id: ticketSales[1]._id,
        //                     contact_id: contacts[1]._id,
        //                     status: TicketSaleStatus.ACTIVE,
        //                     ticket_tier_id: 'general-admission'
        //                 }
        //             ]
        //         }
        //     }
        // );

        // // Update contacts with their purchases
        // await Contact.updateMany(
        //     { _id: contacts[0]._id },
        //     { $set: { purchases: [ticketSales[0]._id] } }
        // );
        // await Contact.updateMany(
        //     { _id: contacts[1]._id },
        //     { $set: { purchases: [ticketSales[1]._id] } }
        // );

        // return {
        //     users,
        //     communities,
        //     events,
        //     ticketSales,
        //     contacts
        // };
    } catch (error) {
        console.error('Error creating mock data:', error);
        throw error;
    }
}