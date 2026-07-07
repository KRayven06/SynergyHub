import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    throw new Error("Please define the MONGODB_URI environment variable");
}

async function connectDB() {
    try {
        const conn = await mongoose.connect(MONGODB_URI as string, {
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 30000, 
            socketTimeoutMS: 45000, 
            family: 4,
        });
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error connecting to MongoDB: ${error}`);
        process.exit(1);
    }
}

export default connectDB;
