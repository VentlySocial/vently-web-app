import { initializeDatabase } from '../models';
import mongoose from 'mongoose';
import { User, Community, Event, TicketSale, Contact } from '../models';
import { DomainType, ActiveStatus } from '../models/community';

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
                description: 'Annual technology conference featuring the latest innovations',
                image_url: 'https://example.com/tech-conf.jpg',
                community_id: communities[0]._id,
                event_times: {
                    start_date: new Date('2024-06-15T09:00:00Z'),
                    end_date: new Date('2024-06-17T17:00:00Z'),
                    timezone: 'America/Los_Angeles',
                },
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
                activeStatus: ActiveStatus.ACTIVE
            },
            {
                name: 'Art Exhibition',
                description: 'Contemporary art exhibition featuring local artists',
                image_url: 'https://example.com/art-exhibition.jpg',
                community_id: communities[1]._id,
                event_times: {
                    start_date: new Date('2024-07-01T10:00:00Z'),
                    end_date: new Date('2024-07-31T18:00:00Z'),
                    timezone: 'America/New_York',
                    duration: 31 // days
                },
                location: {
                    address: '101 Gallery Street',
                    city: 'New York',
                    state: 'NY',
                    zip_code: '10001',
                    coordinates: {
                        latitude: 40.7128,
                        longitude: -74.0060
                    }
                },
                activeStatus: ActiveStatus.ACTIVE
            }
        ]);
        console.log('Created mock events');

        // Create mock ticket sales
        const ticketSales = await TicketSale.create([
            {
                event_id: events[0]._id,
                user_id: users[0]._id,
                quantity: 2,
                total_price: 199.98,
                date_created: Date.now(),
                status: 'completed'
            },
            {
                event_id: events[1]._id,
                user_id: users[1]._id,
                quantity: 1,
                total_price: 49.99,
                date_created: Date.now(),
                status: 'completed'
            }
        ]);
        console.log('Created mock ticket sales');

        // Create mock contacts
        const contacts = await Contact.create([
            {
                user_id: users[0]._id,
                community_id: communities[0]._id,
                date_created: Date.now(),
                status: 'active'
            },
            {
                user_id: users[1]._id,
                community_id: communities[1]._id,
                date_created: Date.now(),
                status: 'active'
            }
        ]);
        console.log('Created mock contacts');

        return {
            users,
            communities,
            events,
            ticketSales,
            contacts
        };
    } catch (error) {
        console.error('Error creating mock data:', error);
        throw error;
    }
}