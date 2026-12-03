import mongoose from 'mongoose';
import { env } from './env.js';

let connectionPromise = null;

// Reuses a single connection across the process instead of opening one per request.
export function connectDB() {
  if (connectionPromise) return connectionPromise;

  mongoose.set('strictQuery', true);

  connectionPromise = mongoose
    .connect(env.MONGODB_URI)
    .then((conn) => {
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return conn;
    })
    .catch((err) => {
      connectionPromise = null;
      console.error('MongoDB connection failed:', err.message);
      throw err;
    });

  return connectionPromise;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  connectionPromise = null;
}
