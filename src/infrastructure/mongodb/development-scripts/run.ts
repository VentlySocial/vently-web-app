import mongoose from 'mongoose';
import { testDatabase } from './test-db';
import { createMockData } from './mock-data';

const command = process.argv[2];

if (!command) {
    console.log('Usage: npx ts-node -P tsconfig.json run.ts [test|mock]');
    process.exit(1);
}

async function main() {
    try {
        switch (command) {
            case 'test':
                await testDatabase();
                break;
            case 'mock':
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