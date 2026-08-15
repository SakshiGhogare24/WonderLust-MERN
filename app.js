import dotenv from "dotenv";
dotenv.config();

//express
import express from 'express';
const app=express();

//mongodb
import mongoose from 'mongoose';
const mongoDb = process.env.MONGO_ATLAS_DB;

main().then(() => console.log("connected to mongodb")).catch(err => console.log(err));

async function main(){
   await mongoose.connect(mongoDb);
}

//cookie parser
import cookieParser from 'cookie-parser';
app.use(cookieParser());

//ejs
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
import methodOverride from "method-override";
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

//error handling
import ExpressError from './utils/ExpressError.js';


//ejs-mate
import ejsMate from "ejs-mate";
app.engine("ejs", ejsMate);

// express router
import listingRouter from './routes/listings.js';
import reviewRouter from './routes/review.js';
import userRouter from './routes/user.js';
import hostRouter from './routes/host.js';
import wishlistRouter from './routes/wishlist.js';
import bookingRouter from './routes/booking.js';
import hostProfileRouter from './routes/hostProfile.js';

//flash
import flash from "connect-flash";

//passport
import passport from "passport";
import passportStrategy from "passport-local";
import User from "./models/user.js";



// app.get("/listings", async (req, res) => {
//     let list=new Listing({
//         title:"test",
//         description:"test",
//         price:100,
//         location:"test",
//         country:"test"
//     });
//     await list.save();
//     res.send("Listing created!");
// });




//cookie
app.get("/cookie",(req,res)=>{
res.cookie("name","sakshi");
res.send("cookie set");
});



//session
import session from "express-session";
//connect-mongo
import MongoStore from "connect-mongo";

const store= MongoStore.create({ mongoUrl: mongoDb,
                                 crypto:{
                                   secret: process.env.SECRET
                                 },
                                 touchAfter: 24*3600
    });

store.on("error",()=>{
  console.log("error in mongo store", err);
});

const sessionObject= { 
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie:{
        expires: Date.now() + 1000*60*60*24*7,
        maxAge: 1000*60*60*24*7,
        httpOnly: true
    }};

app.use(session(sessionObject));


//passport
app.use(passport.initialize());
app.use(passport.session());
passport.use(new passportStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


//flash
app.use(flash());

app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currentUser = req.user;
    next();
});



//listing
app.use("/listings", listingRouter);

//review
app.use("/listings/:id/reviews",reviewRouter);

//user
app.use("/user",userRouter);

//host
app.use("/host", hostRouter);

//host profile
app.use("/hosts", hostProfileRouter);

//wishlist
app.use("/wishlist", wishlistRouter);

//booking
app.use("/bookings", bookingRouter);

app.get("/", (req, res) => {
    res.redirect("/listings");
});

//normal
app.get("/", (req, res) => {
    console.dir(req.cookies);
    let {name}= req.cookies;
    res.send(`${name}`);
});

// Error handling for unknown routes
app.get("/favicon.ico", (req, res) => {
    res.status(204).end();
});

app.all("/*splat", (req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err);
    
    let { statusCode = 500, message = "Something went wrong" } = err;

    res.status(statusCode).render("error", {
        statusCode,
        message
    });
});

// Listen
app.listen(8080, () => {
    console.log("server started!");
});