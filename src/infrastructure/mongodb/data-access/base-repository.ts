import mongoose, { Document, Model } from 'mongoose';
import { connectToDatabase } from '../mongo-db-connection';

export abstract class BaseRepository<T extends mongoose.Document, U extends Partial<T>> {
    protected model: mongoose.Model<T>;

    /**
     * Constructor for the BaseRepository class
     * @param model - The model to use for the repository
     */
    constructor(model: mongoose.Model<T>) {
        this.model = model;
    }
    
    /**
     * Ensures database connection before performing operations
     */
    protected async ensureConnection(): Promise<void> {
        await connectToDatabase();
    }

    /**
     * Create a new document
     * @param data - The data to create the document with
     * @returns The created document
     */
    async create(data: Partial<T>): Promise<T> {
        await this.ensureConnection();
        const document = new this.model(data);
        return document.save();
    }

    /**
     * Find a document by ID
     * @param id - The ID of the document to find
     * @returns The document found
     */
    async findById(id: mongoose.Types.ObjectId): Promise<T | null> {
        await this.ensureConnection();
        return this.model.findById(id);
    }

    /**
     * Find multiple documents by ID
     */
    async findByIds(ids: mongoose.Types.ObjectId[]): Promise<T[]> {
        await this.ensureConnection();
        return this.model.find({_id: {$in: ids}});
    }

    /**
     * Find documents by a query
     * @param query - The query to find the documents with
     * @param options - The options to find the documents with
     * @returns The documents found
     */
    async find(query: any = {}, options: any = {}): Promise<T[]> {
        await this.ensureConnection();
        const docs = await this.model.find(query, null, options).lean();
        return docs as T[];
    }

    /**
     * Find a single document by query
     * @param query - The query to find the document with
     * @returns The document found
     */
    async findOne(query: any): Promise<T | null> {
        await this.ensureConnection();
        return this.model.findOne(query);
    }

    /**
     * Update a document by ID
     * @param id - The ID of the document to update
     * @param updateData - The data to update the document with
     * @returns The updated document
     */
    async updateById(id: mongoose.Types.ObjectId, updateData: Partial<U>): Promise<T | null> {
        await this.ensureConnection();
        return this.model.findByIdAndUpdate(id, updateData as Partial<T>, { new: true });
    }

    /**
     * Delete a document by ID
     * @param id - The ID of the document to delete
     * @returns The deleted document
     */
    async deleteById(id: mongoose.Types.ObjectId): Promise<T | null> {
        await this.ensureConnection();
        return this.model.findByIdAndDelete(id);
    }

    /**
     * Count documents matching a query
     * @param query - The query to count the documents with
     * @returns The number of documents matching the query
     */
    async count(query: any = {}): Promise<number> {
        await this.ensureConnection();
        return this.model.countDocuments(query);
    }

    /**
     * Find out if a document exists by id
     * @param id - The ID of the document to check
     * @returns True if the document exists, false otherwise
     */
    async exists(id: mongoose.Types.ObjectId): Promise<boolean> {
        await this.ensureConnection();
        return this.model.exists({_id: id}) !== null;
    }
} 