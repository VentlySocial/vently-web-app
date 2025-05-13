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
    protected cleanCreate: (item: T[]) => Promise<T[]>;
    protected postCreate: (item: T[]) => Promise<T[]>;
    protected cleanUpdate: (item: U[]) => Promise<U[]>;
    protected postUpdate: (item: T[]) => Promise<T[]>;

    constructor(model: mongoose.Model<T>, repository: R) {
        this.model = model;
        this.repository = repository;
        this.cache = new LRUCache<string, T>({
            max: 100000
        });
        this.cleanCreate = (items: T[]) => {
            return Promise.resolve(items);
        }
        this.cleanUpdate = (items: U[]) => {
            return Promise.resolve(items);
        }
        this.postCreate = (items: T[]) =>  {
            return Promise.resolve(items);
        }
        this.postUpdate = (items: T[]) => {
            return Promise.resolve(items);
        }
    }

    /**
     * Create item
     * @param item - The item to create
     * @returns The created item
     */
    async createItem(items: T[]) {
        const cleanedItems = await this.cleanCreate(items);
        const createdItems = await this.repository.createMany(cleanedItems);
        this.postCreate(createdItems);
        return createdItems;
    }

    /**
     * Get item by id
     * @param id - The id of the item to get
     * @returns The item found
     */
    async getItemById(id: string) {
        const item = await this.repository.findById(toMongooseId(id));
        return item;
    }

    /**
     * Get items by ids
     * @param ids - The ids of the items to get
     * @returns The items found
     */
    async getItemsByIds(ids: string[]) {
        const items = await this.repository.findByIds(ids.map(toMongooseId));
        return items;
    }

    //retrieve most recent by mongo, update the item, then save
    //Do by the service
    /**
     * Update item
     * @param items - The items to update
     * @returns The updated items
     */
    async updateItems(items: U[]) {
        const cleanedItems = await this.cleanUpdate(items);
        let updates = [] as Array<Partial<U> & { _id: mongoose.Types.ObjectId }>;
        cleanedItems.forEach(item => {
            if (!item._id) {
                throw new Error(`${this.model.modelName} id is required`);
            }
            updates.push({
                _id: toMongooseId(item._id.toString()),
                ...item
            });
        });
        const updatedItems = await this.repository.updateManyById(updates);
        this.postUpdate(updatedItems.updatedDocuments);
        return updatedItems.updatedDocuments;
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
        return deletedItem;
    }
}