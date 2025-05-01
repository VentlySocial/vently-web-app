import mongoose, { Document, Model } from 'mongoose';
import { connectToDatabase } from '../mongo-db-connection';

export class BaseRepository<T extends Document> {
    protected model: Model<T>;
    
    constructor(model: Model<T>) {
        this.model = model;
    }
    
    /**
     * Ensures database connection before performing operations
     */
    protected async ensureConnection(): Promise<void> {
        await connectToDatabase();
    }

    /**
     * Find a document by ID
     */
    async findById(id: string): Promise<T | null> {
        await this.ensureConnection();
        return this.model.findById(id);
    }

    /**
     * Find documents by a query
     */
    async find(query: any = {}, options: any = {}): Promise<T[]> {
        await this.ensureConnection();
        const docs = await this.model.find(query, null, options).lean();
        return docs as T[];
    }

    /**
     * Find a single document by query
     */
    async findOne(query: any): Promise<T | null> {
        await this.ensureConnection();
        return this.model.findOne(query);
    }

    /**
     * Create a new document
     */
    async create(data: Partial<T>): Promise<T> {
        await this.ensureConnection();
        const document = new this.model(data);
        return document.save();
    }

    /**
     * Update a document by ID
     */
    async updateById(id: string, updateData: Partial<T>): Promise<T | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(id, updateData, { new: true });
    }

    /**
     * Delete a document by ID
     */
    async deleteById(id: string): Promise<T | null> {
        await this.ensureConnection();
        return this.model.findByIdAndDelete(id);
    }

    /**
     * Count documents matching a query
     */
    async count(query: any = {}): Promise<number> {
        await this.ensureConnection();
        return this.model.countDocuments(query);
    }
} 