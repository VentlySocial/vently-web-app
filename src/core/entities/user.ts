import mongoose from 'mongoose';

export interface User {
  id: string;
  phone_number: string;
  name: {
    firstName: string;
    lastName: string;
  };
  imageId?: string;
  date_created: Date;
  communities?: [mongoose.Types.ObjectId];
}