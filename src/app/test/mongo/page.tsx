
import { connectToDatabase } from '@/infrastructure/mongodb/mongo-db-connection';

export default async function MongoTestPage() {
  try {
    const mongoose = await connectToDatabase();
    return (
      <div>
        <h1>MongoDB Connection Test</h1>
        <p>Connection status: Connected</p>
        <p>Mongoose version: {mongoose.version}</p>
      </div>
    );
  } catch (error) {
    return (
      <div>
        <h1>MongoDB Connection Test</h1>
        <p>Connection status: Failed</p>
        <p>Error: {error instanceof Error ? error.message : 'Unknown error'}</p>
        <div>
          <h2>MongoDB Configuration:</h2>
          <pre>
            URI: {process.env.MONGODB_URI}
            Username: {process.env.MONGODB_USERNAME}
            Password: {'*'.repeat(process.env.MONGODB_PASSWORD?.length || 0)}
          </pre>
        </div>
      </div>
    );
  }
}
