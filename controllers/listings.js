//imports
import Listing from "../models/listing.js";
import ExpressError from "../utils/ExpressError.js";


//main page for listings
const allListings = async (req, res) => {
   const allList=await Listing.find({});
   res.render("listings/index", { allList });
}


//categoryFilter
export const filterByCategory = async (req, res) => {
    const { category } = req.params;

    const allList = await Listing.find({ category });

    res.render("listings/index", { allList });
};


//create new listing card (get request)
const createListing = async (req, res) => {
   const allList=await Listing.find({});
   res.render("listings/new", { allList });
}


//create new listing card (post request)
const submitListing = async (req, res) => {
    console.log(req.body);

    let filename= req.file.filename;
    let url= req.file.path;
    
    const listing = new Listing(req.body.listing);
    listing.owner=req.user._id;

    listing.image={filename,url};
    await listing.save();
    req.flash("success", "Listing created successfully!");
    res.redirect("/listings");

}

//searchBar
const searchListings = async (req, res) => {
    const { query } = req.query;

    const allList = await Listing.find({
        $or: [
            { title: { $regex: query, $options: "i" } },
            { location: { $regex: query, $options: "i" } },
            { country: { $regex: query, $options: "i" } },
            { description: { $regex: query, $options: "i" } }
        ]
    });

    res.render("listings/index", { allList ,query});
};


//show route for a single listing
const showListing = async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id).populate({path: "reviews", populate: {path: "author"}}).populate("owner");

    if (!listing) {
        throw new ExpressError(404, "Listing not found");
    }

    // Determine wishlist state without an extra DB query.
    // req.user.wishlist is an array of ObjectIds; .some() compares via .toString()
    // to avoid ObjectId reference vs. string mismatch.
    const isSaved = req.user
        ? req.user.wishlist.some(wId => wId.toString() === id)
        : false;

    res.render("listings/show", { listing, isSaved });
}


//edit route for a single listing (get request)
const editListing = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        throw new ExpressError(404, "Listing not found");
    }
    res.render("listings/edit", { listing });
}


//update route for a single listing (put request)
const updateListing = async (req, res) => {
    const { id } = req.params;

    let listing = await Listing.findByIdAndUpdate(
    id,
    { $set: req.body.listing },
    {
        runValidators: true,
        new: true,
    }
);
    
    if(typeof req.file!=="undefined")
    {
    let filename= req.file.filename;
    let url= req.file.path;
    listing.image={filename,url};

    await listing.save();
    }
    res.redirect("/listings");
}



//delete route for a single listing (delete request)
 const deleteListing =  async (req, res) => {
    const { id } = req.params;
    await Listing.findByIdAndDelete(id);
    res.redirect("/listings");
}


//exporting all the functions
export default {
    allListings,
    filterByCategory,
    createListing,
    submitListing,
    searchListings,
    showListing,
    editListing,
    updateListing,
    deleteListing
};