import mongoose from "mongoose";
import initdata from "./data.js";
import Listing from "../models/listing.js";

main().then(() => console.log("connected to mongodb")).catch(err => console.log(err));

async function main(){
   await mongoose.connect('mongodb://127.0.0.1:27017/wonderlust');
}

const initDB=async () => {
    try {
        await Listing.deleteMany({});
        initdata.data = initdata.data.map((obj) => ({
            ...obj,
            owner: "6a4d4ac6c8ad2fd3d9cd6b83" //gave all listings only one user as owner for now, can be changed later
        }));
        await Listing.insertMany(initdata.data);
        console.log("Database initialized");
    } catch (error) {
        console.error("Error initializing database:", error);
    }
};

initDB();
