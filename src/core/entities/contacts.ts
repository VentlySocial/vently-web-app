import mongoose from 'mongoose';

export interface Contact {
    id: string;
    phone_number: string;
    name: {
        firstName: string;
        lastName: string;
    };
    imageId?: string;
    communityId: mongoose.Types.ObjectId;
    date_created: Date;
    last_active: Date;
    purchases: mongoose.Types.ObjectId[];
    //REAME: not sure what source is
    // source: string;
}
