import mongoose from 'mongoose';
import { connectToDatabase } from '../mongo-db-connection';

export abstract class BaseRepository<T extends mongoose.Document, U extends Partial<T>> {
    private model: mongoose.Model<T>;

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
     * @throws Error if validation fails or database operation fails
     */
    async create(data: T): Promise<T> {
        await this.ensureConnection();
        const document = new this.model(data);
        return document.save();
    }

    /**
     * Create multiple documents in a single operation
     * @param dataArray - Array of data to create documents with
     * @returns The created documents
     */
    async createMany(dataArray: T[]): Promise<T[]> {
        await this.ensureConnection();
        return this.model.insertMany(dataArray);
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
    async find(
        query: mongoose.FilterQuery<T> = {}, 
        options: mongoose.QueryOptions = {}, 
        sort: mongoose.SortOrder = {}
    ): Promise<T[]> {
        await this.ensureConnection();
        const docs = await this.model.find(query, null, options).sort(sort).lean();
        return docs as T[];
    }

    /**
     * Find a single document by query
     * @param query - The query to find the document with
     * @returns The document found
     */
    async findOne(query: mongoose.FilterQuery<T> = {}): Promise<T | null> {
        await this.ensureConnection();
        return this.model.findOne(query);
    }

    /**
     * Find documents with pagination
     * @param query - The query to find the documents with
     * @param page - The page number (1-based)
     * @param limit - The number of documents per page
     * @param sort - The sort criteria
     * @returns Object containing documents and pagination metadata
     */
    async findPaginated(query: mongoose.FilterQuery<T> = {}, page: number = 1, limit: number = 10, sort: mongoose.SortOrder = {}): Promise<{
        data: T[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            pages: number;
        }
    }> {
        await this.ensureConnection();
        
        const skip = (page - 1) * limit;
        const [data, total] = await Promise.all([
            this.model.find(query).sort(sort).skip(skip).limit(limit).lean(),
            this.model.countDocuments(query)
        ]);
        
        return {
            data: data as T[],
            pagination: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit)
            }
        };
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
     * Update multiple documents matching a query
     * @param query - The query to match documents
     * @param updateData - The data to update the documents with
     * @returns The update result with matchedCount and modifiedCount
     */
    async updateMany(query: mongoose.FilterQuery<T> = {}, updateData: Partial<U>[]): Promise<{
        matchedCount: number;
        modifiedCount: number;
    }> {
        await this.ensureConnection();
        const result = await this.model.updateMany(query, updateData as Partial<T>);
        return {
            matchedCount: result.matchedCount,
            modifiedCount: result.modifiedCount
        };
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
     * Delete multiple documents matching a query
     * @param query - The query to match documents to delete
     * @returns The number of documents deleted
     */
    async deleteMany(query: mongoose.FilterQuery<T> = {}): Promise<number> {
        await this.ensureConnection();
        const result = await this.model.deleteMany(query);
        return result.deletedCount || 0;
    }

    /**
     * Count documents matching a query
     * @param query - The query to count the documents with
     * @returns The number of documents matching the query
     */
    async count(query: mongoose.FilterQuery<T> = {}): Promise<number> {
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

    /**
     * Perform an atomic update operation (findOneAndUpdate)
     * @param query - The query to find the document
     * @param updateData - The data to update the document with
     * @param options - Options for the operation
     * @returns The updated document
     */
    async findOneAndUpdate(
        query: mongoose.FilterQuery<T> = {}, 
        updateData: Partial<U>, 
        options: { new?: boolean; upsert?: boolean } = { new: true }
    ): Promise<T | null> {
        await this.ensureConnection();
        return this.model.findOneAndUpdate(query, updateData as Partial<T>, options);
    }
} 