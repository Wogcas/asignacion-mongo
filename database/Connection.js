import mongoose from "mongoose";
import Config from "./Config.js";

async function connectDB() {
    try {
        await mongoose.connect(Config.mongodb.uri, {
            dbName: Config.mongodb.dbName,
            ...Config.mongodb.options
        });
        console.log(`Connected to the database: ${Config.mongodb.dbName}`);
    } catch (err) {
        console.error(`Error connecting to the database: ${err}`);
        throw err;
    }
}

async function closeDB() {
    try {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    } catch (error) {
        console.error('Error disconnecting from MongoDB:', error);
        throw error;
    }
}

export { connectDB, closeDB };