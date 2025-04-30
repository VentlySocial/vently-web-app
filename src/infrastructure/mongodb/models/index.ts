import { connectToDatabase } from '../mongo-db-connection';
import mongoose from 'mongoose';

// Import all models
export * from './contacts';
export * from './event';
export * from './ticketsale'; 
export * from './community';
export * from './ventlyuser';

// Initialize database and collections
export async function initializeDatabase() {
    const db = await connectToDatabase();
    
    // Log connected collections for verification
    const collections = Object.keys(mongoose.connection.collections);
    console.log('Connected to MongoDB. Available collections:', collections);
    
    return db;
}

// Initialize DB on import
initializeDatabase().catch(err => {
    console.error('Failed to initialize database:', err);
});

/**
 * Helper function to create a model with a specific collection name
 * @param modelName The singular name of the model (e.g., 'Community')
 * @param schema The mongoose schema
 * @param collectionName The exact collection name to use (e.g., 'communities')
 */
export function createModel<T, M extends mongoose.Model<T>>(
    modelName: string, 
    schema: mongoose.Schema<T>, 
    collectionName?: string
): M {
    return (mongoose.models[modelName] as M) || 
        mongoose.model<T, M>(
            modelName, 
            schema, 
            collectionName // If provided, this overrides the default pluralization
        );
}

{/**
    TODO:
    - add functions to models to return entitiy
    - create function to modify a document in collection and auto update last written to time    
*/}