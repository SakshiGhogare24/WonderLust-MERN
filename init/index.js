import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

console.log(process.env.MONGO_ATLAS_DB); // Temporary check

import mongoose from "mongoose";
import initdata from "./data.js";
import Listing from "../models/listing.js";

main()
  .then(async () => {
    console.log("Connected to MongoDB");
    await initDB();
    mongoose.connection.close();
  })
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect(process.env.MONGO_ATLAS_DB);
}

const initDB=async () => {
    try {
        await Listing.deleteMany({});
        initdata.data = initdata.data.map((obj) => ({
            ...obj,
            owner: "6a5e2bd1acbde5fda71a73ef" //gave all listings only one user as owner for now, can be changed later
        }));
        await Listing.insertMany(initdata.data);
        console.log("Database initialized");
    } catch (error) {
        console.error("Error initializing database:", error);
    }
};


