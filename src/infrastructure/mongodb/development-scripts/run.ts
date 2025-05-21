import mongoose from 'mongoose';
import { testDatabase } from './test-db';
import { createMockData } from './mock-data';
import { initializeDatabase } from '../models';
const command = process.argv[2];

if (!command) {
    console.log('Usage: npx ts-node -P tsconfig.json run.ts [test|mock]');
    process.exit(1);
}

async function main() {
    try {
        // Initialize database connection once
        await initializeDatabase();
        console.log('Connected to MongoDB');

        switch (command) {
            case 'test':
                await testDatabase();
                break;
            case 'mock':
                //create mock data in sequence
                console.log('Creating mock data...');
                await createMockData();
                break;
            default:
                console.log('Unknown command. Use "test" or "mock"');
                process.exit(1);
        }
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    } finally {
        await mongoose.connection.close();
    }
}

main(); 