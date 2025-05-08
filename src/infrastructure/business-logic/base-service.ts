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

    constructor(model: mongoose.Model<T>, repository: R) {
        this.model = model;
        this.repository = repository;
        this.cache = new LRUCache<string, T>({
            max: 100000
        });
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
}