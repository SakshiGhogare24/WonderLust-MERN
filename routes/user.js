import express from "express";
import wrapAsync from "../utils/wrapAsync.js";
import flash from "connect-flash";
import passport from "passport";
import {  saveRedirectUrl } from "../middleware.js";
import userController from "../controllers/user.js";



const router = express.Router();

router.use(flash());



/* Signup */
router.route("/signup")
.get((req, res) => {
    res.render("users/signup");
})
.post(wrapAsync(userController.signup));


/* Login */
router.route("/login")
.get((req, res) => {
    res.render("users/login");
})
.post(
    saveRedirectUrl,
    passport.authenticate("local", {
        failureRedirect: "/user/login",
        failureFlash: "Invalid username or password."
    }),
    userController.login
);


// Logout route
router.post("/logout", userController.logout);

export default router;
