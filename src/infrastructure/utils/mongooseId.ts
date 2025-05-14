import mongoose from "mongoose";

export const toMongooseId = (id: string): mongoose.Types.ObjectId => {
    return new mongoose.Types.ObjectId(id);
}

export const toMongooseIdArray = (ids: string[]): mongoose.Types.ObjectId[] => {
    return ids.map(toMongooseId);
}