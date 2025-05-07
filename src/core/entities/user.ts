import mongoose from 'mongoose';
import { VentlyObservable } from './base';

export interface UserEntity {
  id: string;
  phone_number: string;
  name: {
    first_name: string;
    last_name: string;
  };
  image_url: string | null;
  date_created: number;
  communities: [mongoose.Types.ObjectId];
}

export type CleanUser = VentlyObservable<UserEntity>

export type UpdateUser = Omit<UserEntity, 'id' | 'date_created'>;