import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

interface Config {
    twilio: {
      accountSid: string;
      authToken: string;
      verifyServiceSid: string;
      sid: string;
      secret: string;
    };
    mongodb: {
      uri: string;
      username: string;
      password: string;
    };

  }
  
  // Load environment variables
  const config: Config = {
    twilio: {
      accountSid: process.env.TWILIO_ACCOUNT_SID || '',
      authToken: process.env.TWILIO_AUTH_TOKEN || '',
      verifyServiceSid: process.env.TWILIO_VERIFY_SERVICE_SID || '',
      sid: process.env.TWILIO_SID || '',
      secret: process.env.TWILIO_SECRET || '',
    },
    mongodb: {
      uri: process.env.MONGODB_URI || '',
      username: process.env.MONGODB_USERNAME || '',
      password: process.env.MONGODB_PASSWORD || '',
    },
  };
  
  export { config }; 