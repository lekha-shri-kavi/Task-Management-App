
require("dotenv").config();
const mongoose = require("mongoose");

async function testConnection() {
    try {
        console.log("Testing MongoDB connection...");

        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 15000
        });

        console.log("SUCCESS: MongoDB connected!");
        console.log("Database:", mongoose.connection.name);

        await mongoose.disconnect();
        process.exit(0);

    } catch (error) {
        console.log("FAILED:", error.message);

        if (error.reason) {
            console.log("Reason:", error.reason);
        }

        process.exit(1);
    }
}

testConnection();
