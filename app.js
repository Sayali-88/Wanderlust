
if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");

const User = require("./models/user.js");
const ExpressError = require("./utils/ExpressError.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const dbUrl = process.env.ATLAS_DB_URL;

// Basic configuration
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.engine("ejs", ejsMate);

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// Trust Render's proxy when running in production
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// Session store
const store = MongoStore.create({
  mongoUrl: dbUrl,
  crypto: {
    secret: process.env.SECRET,
  },
  touchAfter: 24 * 3600,
});

store.on("error", (err) => {
  console.error("ERROR IN MONGO SESSION STORE:", err);
});

// Session configuration
const sessionOptions = {
  store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  },
};

app.use(session(sessionOptions));
app.use(flash());

// Passport configuration
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Flash messages and current user
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

// Routes
app.get("/", (req, res) => {
  res.redirect("/listings");
});

app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);
// 404 error handler
app.use((req, res, next) => {
  next(new ExpressError(404, "Page not found!"));
});

// General error handler
app.use((err, req, res, next) => {
  console.error("ERROR NAME:", err.name);
  console.error("ERROR MESSAGE:", err.message);
  console.error("ERROR STACK:", err.stack);

  if (res.headersSent) {
    return next(err);
  }

  const { statusCode = 500, message = "Something Went Wrong" } = err;

  res.status(statusCode).render("error.ejs", { message });
});

// Connect to MongoDB and start server
async function main() {
  if (!dbUrl) {
    throw new Error("ATLAS_DB_URL is missing from your .env file");
  }

  if (!process.env.SECRET) {
    throw new Error("SECRET is missing from your .env file");
  }

  await mongoose.connect(dbUrl);
  console.log("Connected to DB");

  app.listen(8080, () => {
    console.log("Server is listening on port 8080");
  });
}

main().catch((err) => {
  console.error("DATABASE CONNECTION ERROR:", err);
  process.exit(1);
});
