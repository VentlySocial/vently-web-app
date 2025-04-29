export const mongodbConfig = {
  uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/vently',
  options: {
    bufferCommands: false,
  },
  auth: {
    username: process.env.MONGODB_USERNAME || 'admin',
    password: process.env.MONGODB_PASSWORD || 'password',
  },
}; 