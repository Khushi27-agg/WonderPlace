const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });
const express = require("express");
const router = express.Router();
const ExpressError = require("../utils/ExpressError.ejs");
const wrapAsync = require("../utils/wrapAsync.js");
const { listingSchema } = require("../schema.js");
const { isLoggedIn, isOwner } = require("../middleware.js");
const listingController = require("../controllers/listing.js");

// ================= VALIDATION MIDDLEWARE =================

const validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);

  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");

    throw new ExpressError(400, errMsg);
  }

  next();
};

// ================= LISTING ROUTES =================

// INDEX + CREATE

router
  .route("/")
  .get(wrapAsync(listingController.index))

  .post(
    isLoggedIn,
    upload.single("image"),
    validateListing,
    wrapAsync(listingController.create),
  );

// ================= NEW ROUTE =================

router.get("/new", isLoggedIn, (req, res) => {
  res.render("listings/new.ejs");
});

// ================= EDIT PAGE =================

router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingController.edit));

// ================= SHOW + UPDATE + DELETE =================

router
  .route("/:id")

  .get(wrapAsync(listingController.show))

  .patch(
    isLoggedIn,
    isOwner,
    upload.single("image"),
    validateListing,
    wrapAsync(listingController.update),
  )

  .delete(isLoggedIn, isOwner, wrapAsync(listingController.destroy));

module.exports = router;
