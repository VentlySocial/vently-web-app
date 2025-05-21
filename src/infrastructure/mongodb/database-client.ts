import mongoose from 'mongoose';
import { mongodbConfig } from './mongo-db-config';

class DatabaseClient {
    private static instance: DatabaseClient;
    private isConnected: boolean = false;
    private connectionPromise: Promise<typeof mongoose> | null = null;

    private constructor() {
        // Set up connection event handlers
        mongoose.connection.on('connected', () => {
            console.log('MongoDB connected');
            this.isConnected = true;
        });

        mongoose.connection.on('disconnected', () => {
            console.log('MongoDB disconnected');
            this.isConnected = false;
        });

        mongoose.connection.on('error', (error) => {
            console.error('MongoDB connection error:', error);
            this.isConnected = false;
        });

        // Handle process termination
        process.on('SIGINT', this.gracefulShutdown.bind(this));
        process.on('SIGTERM', this.gracefulShutdown.bind(this));
    }

    public static getInstance(): DatabaseClient {
        if (!DatabaseClient.instance) {
            DatabaseClient.instance = new DatabaseClient();
        }
        return DatabaseClient.instance;
    }

    public async connect(): Promise<void> {
        if (this.isConnected && mongoose.connection.readyState === 1) {
            return;
        }

        if (this.connectionPromise) {
            await this.connectionPromise;
            return;
        }

        try {
            const opts = {
                ...mongodbConfig.options,
                user: mongodbConfig.auth.username,
                pass: mongodbConfig.auth.password,
                // Production-specific options
                maxPoolSize: 10, // Adjust based on your needs
                minPoolSize: 5,
                serverSelectionTimeoutMS: 5000,
                socketTimeoutMS: 45000,
                family: 4, // Use IPv4, skip trying IPv6
                keepAlive: true,
                keepAliveInitialDelay: 300000, // 5 minutes
            };

            this.connectionPromise = mongoose.connect(mongodbConfig.uri, opts);
            await this.connectionPromise;
            
            // Wait for the connection to be fully established
            if (mongoose.connection.readyState !== 1) {
                await new Promise<void>((resolve) => {
                    if (mongoose.connection.readyState === 1) {
                        resolve();
                    } else {
                        mongoose.connection.once('connected', () => resolve());
                    }
                });
            }
            
            this.isConnected = true;
        } catch (error) {
            this.connectionPromise = null;
            this.isConnected = false;
            console.error('Failed to connect to MongoDB:', error);
            throw error;
        }
    }

    public async disconnect(): Promise<void> {
        if (!this.isConnected) {
            return;
        }

        try {
            await mongoose.connection.close();
            this.isConnected = false;
            this.connectionPromise = null;
            console.log('Disconnected from MongoDB');
        } catch (error) {
            console.error('Failed to disconnect from MongoDB:', error);
            throw error;
        }
    }

    public getConnection(): typeof mongoose {
        if (!this.isConnected || mongoose.connection.readyState !== 1) {
            throw new Error('Database not connected. Call connect() first.');
        }
        return mongoose;
    }

    private async gracefulShutdown(): Promise<void> {
        console.log('Received shutdown signal. Closing MongoDB connection...');
        try {
            await this.disconnect();
            console.log('MongoDB connection closed successfully');
            process.exit(0);
        } catch (error) {
            console.error('Error during graceful shutdown:', error);
            process.exit(1);
        }
    }
}

export const databaseClient = DatabaseClient.getInstance(); 