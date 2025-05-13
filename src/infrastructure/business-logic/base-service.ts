import mongoose from 'mongoose';
import { BaseRepository } from "../mongodb/data-access/base-repository";
import { LRUCache } from 'lru-cache';
import { toMongooseId } from '../util.ts/mongooseId';

export abstract class BaseService<
    T extends mongoose.Document,
    U extends Partial<T>,
    R extends BaseRepository<T, U>
> {
    protected model: mongoose.Model<T>;
    protected repository: R;
    protected cache: LRUCache<string, T>;
    protected cleanCreate: (item: T) => Promise<T>;
    protected postCreate: (item: T) => Promise<void>;
    protected cleanUpdate: (item: U) => Promise<U>;
    protected postUpdate: (item: T) => Promise<void>;

    constructor(model: mongoose.Model<T>, repository: R) {
        this.model = model;
        this.repository = repository;
        this.cache = new LRUCache<string, T>({
            max: 100000
        });
        this.cleanCreate = (item: T) => {
            return Promise.resolve(item);
        }
        this.cleanUpdate = (item: U) => {
            return Promise.resolve(item);
        }
        this.postCreate = (item: T) =>  {
            return Promise.resolve();
        }
        this.postUpdate = (item: T) => {
            return Promise.resolve();
        }
    }

    /**
     * Cache
     * functions should be called within methods anytime a user is updated or retrieved
     * README: cache should be updated anytime a user is updated, made, retrieved from db
     * cache can be read from anytime we just want to read data
     */

    /**
     * Get user from cache
     * @param id - The ID of the user to get
     * @returns The user found, or null if not found
     */
    public async getFromCache(id: string) {
        if (this.cache.has(id)) {
            return this.cache.get(id);
        } else {
            const item = await this.repository.findById(toMongooseId(id));
            if (item) {
                this.cache.set(id, item);
                return item;
            }
            throw new Error('Item not found');
        }
    }

    /**
     * Get items from cache
     * @param ids - The IDs of the items to get
     * @returns The items found, and the ids that were not found
     */
    public async getItemsFromCache(ids: string[]) {
        // Get all items from cache in one pass
        const { items, missingIds } = ids.reduce((acc, id) => {
            const item = this.cache.get(id);
            if (item) {
                acc.items.push(item);
            } else {
                acc.missingIds.push(id);
            }
            return acc;
        }, { items: [] as T[], missingIds: [] as string[] });

        // If we have missing users, fetch them from DB
        if (missingIds.length > 0) {
            const itemsFromDb = await this.repository.findByIds(missingIds.map(toMongooseId));
            
            // Update cache and add to items array
            itemsFromDb.forEach(item => {
                this.cache.set(item.id, item);
                items.push(item);
            });
        }

        // Calculate non-existent items by comparing original IDs with found items
        const foundIds = new Set(items.map(item => item.id));
        const nonExistentItems = ids.filter(id => !foundIds.has(id));

        return { items, nonExistentItems };
    }

    public updateItemInCache(id: string, item: T): void {
        this.cache.set(id, item);
    }

    public removeItemFromCache(id: string): void {
        this.cache.delete(id);
    }

    public clearCache(): void {
        this.cache.clear();
    }

    /**
     * Create item
     * @param item - The item to create
     * @returns The created item
     */
    async createItem(item: T) {
        const createdItem = await this.repository.create(await this.cleanCreate(item));
        this.updateItemInCache(createdItem.id, createdItem);
        this.postCreate(createdItem);
        return createdItem;
    }

    /**
     * Get item by id
     * @param id - The id of the item to get
     * @returns The item found
     */
    async getItemById(id: string) {
        const item = await this.repository.findById(toMongooseId(id));
        if (item) {
            this.updateItemInCache(id, item);
        }
        return item;
    }

    /**
     * Get items by ids
     * @param ids - The ids of the items to get
     * @returns The items found
     */
    async getItemsByIds(ids: string[]) {
        const items = await this.repository.findByIds(ids.map(toMongooseId));
        items.forEach(item => {
            this.updateItemInCache(item.id, item);
        });
        return items;
    }

    //retrieve most recent by mongo, update the item, then save
    //Do by the service
    /**
     * Update item
     * @param id - The id of the item to update
     * @param item - The item to update
     * @returns The updated item
     */
    async updateItem(id: string, item: U) {
        const updatedItem = await this.repository.updateById(toMongooseId(id), await this.cleanUpdate(item));
        if (!updatedItem) {
            throw new Error(`${this.model.modelName} not found`);
        }
        this.updateItemInCache(id, updatedItem);
        this.postUpdate(updatedItem);
        return updatedItem;
    }

    /**
     * Delete item
     * @param id - The id of the item to delete
     * @returns The deleted item
     */
    async deleteItem(id: string) {
        const deletedItem = await this.repository.deleteById(toMongooseId(id));
        if (!deletedItem) {
            throw new Error(`${this.model.modelName} not found`);
        }
        this.removeItemFromCache(id);
        return deletedItem;
    }
}