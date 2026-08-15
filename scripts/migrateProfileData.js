import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import User from "../models/user.js";
import Host from "../models/host.js";

const mongoDb = process.env.MONGO_ATLAS_DB;

async function migrateData() {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect(mongoDb);
        console.log("Connected to MongoDB.");

        console.log("--- Starting Migration ---");

        // 1. Backfill createdAt for all Users if they don't have it
        const users = await User.find({});
        let usersUpdated = 0;
        for (const user of users) {
            let updated = false;
            // if timestamps were not present, mongoose adds them as undefined initially
            if (!user.createdAt) {
                user.createdAt = user._id.getTimestamp();
                updated = true;
            }
            if (!user.updatedAt) {
                user.updatedAt = user._id.getTimestamp();
                updated = true;
            }
            
            if (updated) {
                // bypass validation just to add timestamps
                await User.updateOne({ _id: user._id }, { 
                    $set: { 
                        createdAt: user.createdAt, 
                        updatedAt: user.updatedAt 
                    } 
                });
                usersUpdated++;
            }
        }
        console.log(`Backfilled timestamps for ${usersUpdated} users.`);

        // 2. Migrate bio and city from Host to User using raw MongoDB operations
        // Since we are about to remove bio and city from Host schema, we can use the model with strict: false
        // or just use mongoose.connection.db.collection to be completely safe from schema stripping.
        const db = mongoose.connection.db;
        const hostsCollection = db.collection('hosts');
        const usersCollection = db.collection('users');

        const hostsCursor = hostsCollection.find({});
        const hostsArray = await hostsCursor.toArray();

        let hostsMigrated = 0;
        for (const rawHost of hostsArray) {
            let userUpdate = {};
            
            if (rawHost.bio && typeof rawHost.bio === 'string' && rawHost.bio.length > 0) {
                userUpdate.bio = rawHost.bio;
            }
            if (rawHost.city && typeof rawHost.city === 'string' && rawHost.city.length > 0) {
                userUpdate.city = rawHost.city;
            }

            if (Object.keys(userUpdate).length > 0) {
                // Update User document
                await usersCollection.updateOne(
                    { _id: rawHost.user },
                    { $set: userUpdate }
                );
                
                // Remove from Host document
                await hostsCollection.updateOne(
                    { _id: rawHost._id },
                    { $unset: { bio: "", city: "", phone: "", profileImage: "" } }
                );
                hostsMigrated++;
            } else {
                 // Even if empty, ensure phone and profileImage are removed from Host
                 await hostsCollection.updateOne(
                    { _id: rawHost._id },
                    { $unset: { phone: "", profileImage: "", bio: "", city: "" } }
                );
            }
        }
        console.log(`Migrated bio/city and stripped old fields for ${hostsArray.length} hosts (${hostsMigrated} had data migrated).`);

        console.log("--- Migration Completed Successfully ---");
        process.exit(0);
    } catch (err) {
        console.error("Migration Failed:", err);
        process.exit(1);
    }
}

migrateData();
