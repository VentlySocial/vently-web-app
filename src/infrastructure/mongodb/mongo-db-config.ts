export const mongodbConfig = {
  //TODO: this is for testing, remove before production
  // uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/vently',
  uri: process.env.MONGODB_URI || `mongodb://${process.env.MONGODB_USERNAME}:${process.env.MONGODB_PASSWORD}@localhost:27017/vently?authSource=admin`,
  options: {
    bufferCommands: false,
  },
  auth: {
    username: process.env.MONGODB_USERNAME || 'admin',
    password: process.env.MONGODB_PASSWORD || 'password',
  },
}; 