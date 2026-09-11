require("dotenv").config();
const express = require("express");
const app = express();

const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

const ExpressError = require("./utils/ExpressError.ejs");

const listings = require("./routes/listings.js");
const reviews = require("./routes/reviews.js");
const users = require("./routes/user.js");

const dbURL = process.env.MONGO_URL;

const session = require("express-session");
const MongoStore = require("connect-mongo").MongoStore;
const flash = require("connect-flash");

const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const { saveRedirectUrl } = require("./middleware.js");

app.set("view engine", "ejs");
app.engine("ejs", ejsMate);
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(methodOverride("_method"));

async function main() {
  if (!dbURL) {
    throw new Error("MONGO_URL is not defined. Add it to your .env file.");
  }

  await mongoose.connect(dbURL);
  console.log("connected to db");
}

main().catch((err) => {
  console.log(err);
});

const store = MongoStore.create({
  mongoUrl: dbURL,
  crypto: {
    secret: process.env.SESSION_SECRET,
  },
  touchAfter: 24 * 3600,
});

store.on("error", () => {
  console.log("Error in mongo session");
});

const sessionOptions = {
  store,
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  },
};

app.use(session(sessionOptions));

// Flash
app.use(flash());

// Passport
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Global middleware
app.use(saveRedirectUrl);

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currentUser = req.user || null;
  next();
});

// Debug middleware
app.use((req, res, next) => {
  console.log("PATH:", req.path);
  console.log("AUTHENTICATED:", req.isAuthenticated());
  console.log("USER:", req.user);
  next();
});

// Demo user
app.get("/demouser", async (req, res) => {
  let fakeUser = new User({
    username: "student123",
    email: "student123@gmail.com",
  });

  let registeredUser = await User.register(fakeUser, "Hello User");

  res.send(registeredUser);
});

// Home
app.get("/", (req, res) => {
  res.redirect("/listings");
});

// Routes
app.use("/listings", listings);

app.use("/listings/:id/reviews", reviews);

app.use("/", users);

// About
app.get("/about", (req, res) => {
  res.render("listings/about");
});

// 404 Error
app.use((req, res, next) => {
  next(new ExpressError(404, "Page not found!"));
});

// Error Handler
app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something went wrong!" } = err;

  res.status(statusCode).render("error.ejs", { err });
});

// Server
app.listen(8080, () => {
  console.log("server is listening on port 8080");
});
