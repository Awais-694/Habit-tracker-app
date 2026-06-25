import dns from 'node:dns';
import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
    const connectionString = process.env.MONGO_URI;

    if (!connectionString) {
        throw new Error('MONGO_URI is not defined in the .env file.');
    }

    // dns.setServers(['1.1.1.1', '8.8.8.8']);

    const connection = await mongoose.connect(connectionString, {
        family: 4
    });
    console.log(`MongoDB connected successfully: ${connection.connection.host}`);
};
