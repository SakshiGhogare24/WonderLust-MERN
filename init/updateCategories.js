import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

console.log(process.env.MONGO_ATLAS_DB); // Temporary check

import mongoose from "mongoose";
import Listing from "../models/listing.js";

main()
  .then(async () => {
    console.log("Connected to MongoDB");
    await updateCategories();
    mongoose.connection.close();
  })
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect(process.env.MONGO_ATLAS_DB);
}

async function updateCategories() {
    const categoryMap = {
        "Cozy Beachfront Cottage": "Beach",
        "Modern Loft in Downtown": "City",
        "Mountain Retreat": "Mountain",
        "Historic Villa in Tuscany": "Luxury",
        "Secluded Treehouse Getaway": "Camping",
        "Beachfront Paradise": "Beach",
        "Rustic Cabin by the Lake": "Lake",
        "Luxury Penthouse with City Views": "Luxury",
        "Ski-In/Ski-Out Chalet": "Mountain",
        "Safari Lodge in the Serengeti": "Trending",
        "Historic Canal House": "City",
        "Private Island Retreat": "Luxury",
        "Charming Cottage in the Cotswolds": "Cabin",
        "Historic Brownstone in Boston": "City",
        "Beachfront Bungalow in Bali": "Beach",
        "Mountain View Cabin in Banff": "Mountain",
        "Art Deco Apartment in Miami": "City",
        "Tropical Villa in Phuket": "Luxury",
        "Historic Castle in Scotland": "Castle",
        "Desert Oasis in Dubai": "Luxury",
        "Rustic Log Cabin in Montana": "Cabin",
        "Beachfront Villa in Greece": "Beach",
        "Eco-Friendly Treehouse Retreat": "Camping",
        "Historic Cottage in Charleston": "Cabin",
        "Modern Apartment in Tokyo": "City",
        "Lakefront Cabin in New Hampshire": "Lake",
        "Luxury Villa in the Maldives": "Luxury",
        "Ski Chalet in Aspen": "Mountain",
        "Secluded Beach House in Costa Rica": "Beach",
    };

    for (const [title, category] of Object.entries(categoryMap)) {
        await Listing.updateOne(
            { title },
            { $set: { category } }
        );
    }

    console.log("✅ Categories updated successfully!");
    
}