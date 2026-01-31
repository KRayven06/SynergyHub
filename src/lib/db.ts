import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    throw new Error("Please define the MONGODB_URI environment variable inside .env.local");
}

/* Global cache to prevent multiple connections in dev mode HMR */
let cached = (global as any).mongoose;

if (!cached) {
    cached = (global as any).mongoose = { conn: null, promise: null };
}

async function connectDB() {
    if (cached.conn) {
        if (process.env.NODE_ENV !== "production") {
            // console.log("⚡ Using cached MongoDB connection");
        }
        return cached.conn;
    }

    if (!cached.promise) {
        const opts = {
            bufferCommands: true, // Allow Mongoose to buffer commands until connected
            maxPoolSize: 10,      // Maintain up to 10 socket connections
            serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
            socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
        };

        cached.promise = mongoose.connect(MONGODB_URI!, opts).then((mongoose) => {
            console.log("✅ New MongoDB Connection Established");
            return mongoose;
        });
    }

    try {
        cached.conn = await cached.promise;
    } catch (e) {
        cached.promise = null; // Reset promise on failure so we can retry
        throw e;
    }

    return cached.conn;
}

export default connectDB;
