import { initializeDatabase } from '../models';
import mongoose from 'mongoose';
import { User, Community, Event, TicketSale, Contact } from '../models';
import { DomainType, ActiveStatus } from '../models/community';

export async function createMockData() {
    try {
        // Initialize database
        await initializeDatabase();
        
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
        const users = await User.create([
            {
                phone_number: '+1234567890',
                name: {
                    first_name: 'John',
                    last_name: 'Doe'
                },
                image_url: 'https://example.com/john.jpg',
                date_created: Date.now(),
                communities: []
            },
            {
                phone_number: '+1987654321',
                name: {
                    first_name: 'Jane',
                    last_name: 'Smith'
                },
                image_url: 'https://example.com/jane.jpg',
                date_created: Date.now(),
                communities: []
            }
        ]);
        console.log('Created mock users');

        // Create mock communities
        const communities = await Community.create([
            {
                name: 'Tech Enthusiasts',
                image_url: 'https://example.com/tech.jpg',
                owner: users[0]._id,
                location: {
                    address: '123 Tech Street',
                    city: 'San Francisco',
                    state: 'CA',
                    zip_code: '94105',
                    coordinates: {
                        latitude: 37.7749,
                        longitude: -122.4194
                    }
                },
                domain: {
                    domain: 'tech-enthusiasts.com',
                    domain_type: DomainType.TOP_LEVEL_DOMAIN
                },
                date_created: Date.now(),
                admins: [users[0]._id],
                activeStatus: ActiveStatus.ACTIVE
            },
            {
                name: 'Art Lovers',
                image_url: 'https://example.com/art.jpg',
                owner: users[1]._id,
                location: {
                    address: '456 Art Avenue',
                    city: 'New York',
                    state: 'NY',
                    zip_code: '10001',
                    coordinates: {
                        latitude: 40.7128,
                        longitude: -74.0060
                    }
                },
                domain: {
                    domain: 'art-lovers.com',
                    domain_type: DomainType.TOP_LEVEL_DOMAIN
                },
                date_created: Date.now(),
                admins: [users[1]._id],
                activeStatus: ActiveStatus.ACTIVE
            }
        ]);
        console.log('Created mock communities');

        // Update users with community references
        await User.updateMany(
            { _id: { $in: users.map(u => u._id) } },
            { $set: { communities: communities.map(c => c._id) } }
        );

        // Create mock events
        const events = await Event.create([
            {
                name: 'Tech Conference 2024',
                description: 'Annual technology conference',
                image_url: 'https://example.com/tech-conf.jpg',
                community: communities[0]._id,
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
                date_created: Date.now(),
                start_date: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days from now
                end_date: Date.now() + 8 * 24 * 60 * 60 * 1000,  // 8 days from now
                ticket_sales: [],
                activeStatus: ActiveStatus.ACTIVE
            },
            {
                name: 'Art Exhibition',
                description: 'Modern art showcase',
                image_url: 'https://example.com/art-exhibition.jpg',
                community: communities[1]._id,
                location: {
                    address: '321 Gallery Street',
                    city: 'New York',
                    state: 'NY',
                    zip_code: '10001',
                    coordinates: {
                        latitude: 40.7128,
                        longitude: -74.0060
                    }
                },
                date_created: Date.now(),
                start_date: Date.now() + 14 * 24 * 60 * 60 * 1000, // 14 days from now
                end_date: Date.now() + 15 * 24 * 60 * 60 * 1000,  // 15 days from now
                ticket_sales: [],
                activeStatus: ActiveStatus.ACTIVE
            }
        ]);
        console.log('Created mock events');

        // Create mock ticket sales
        const ticketSales = await TicketSale.create([
            {
                event: events[0]._id,
                buyer: users[0]._id,
                purchase_info: {
                    purchase_date: Date.now(),
                    stripe_id: 'mock_stripe_id_1',
                    amount: 100.00
                },
                date_created: Date.now(),
                activeStatus: ActiveStatus.ACTIVE
            },
            {
                event: events[1]._id,
                buyer: users[1]._id,
                purchase_info: {
                    purchase_date: Date.now(),
                    stripe_id: 'mock_stripe_id_2',
                    amount: 75.00
                },
                date_created: Date.now(),
                activeStatus: ActiveStatus.ACTIVE
            }
        ]);
        console.log('Created mock ticket sales');

        // Update events with ticket sales
        await Event.updateMany(
            { _id: { $in: events.map(e => e._id) } },
            { $set: { ticket_sales: ticketSales.map(ts => ts._id) } }
        );

        // Create mock contacts
        await Contact.create([
            {
                phone_number: '+1122334455',
                name: {
                    first_name: 'Alice',
                    last_name: 'Johnson'
                },
                image_url: 'https://example.com/alice.jpg',
                date_created: Date.now(),
                communities: [communities[0]._id],
                activeStatus: ActiveStatus.ACTIVE
            },
            {
                phone_number: '+1555666777',
                name: {
                    first_name: 'Bob',
                    last_name: 'Wilson'
                },
                image_url: 'https://example.com/bob.jpg',
                date_created: Date.now(),
                communities: [communities[1]._id],
                activeStatus: ActiveStatus.ACTIVE
            }
        ]);
        console.log('Created mock contacts');

        console.log('Mock data created successfully!');
    } catch (error) {
        console.error('Error creating mock data:', error);
    } finally {
        // Close the connection
        await mongoose.connection.close();
    }
}

createMockData(); 