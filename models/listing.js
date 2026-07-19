import mongoose from "mongoose";
import Review from "./review.js";

const Schema=mongoose.Schema;


const listingSchema=new Schema({
    title:
    { type:String,
      required:true,    
    },
    description: String,
    image: {
  filename: {
    type: String,
    default: "listingimage"
  },
  url: {
    type: String,
    default: "https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?..."
  }
},
    price: Number,
    location: String,
    country: String,
    reviews:[{
       type: Schema.Types.ObjectId,
       ref: "Review"
   }],
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    category: {
    type: String,
    enum: [
        "Beach",
        "Mountain",
        "Camping",
        "Cabin",
        "Lake",
        "Farm",
        "City",
        "Luxury",
        "Trending",
        "Castle",
        "Pool",
        "Arctic"
    ],
    required: true,
    default: "Trending"
       }

});






listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  }
});

const Listing = mongoose.model("Listing", listingSchema);

export default Listing;
