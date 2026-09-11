const Listing = require("../models/listing.js");
const NodeGeocoder = require("node-geocoder");

const geocoder = NodeGeocoder({
  provider: "openstreetmap",
});
// ================= INDEX ROUTE =================
module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});

  res.render("listings/index.ejs", { allListings });
};

// ================= CREATE ROUTE =================
module.exports.create = async (req, res) => {
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  if (req.file) {
    newListing.image = {
      url: req.file.path,
      filename: req.file.filename,
    };
  }
  // ================= GEOCODING =================
  const location = await geocoder.geocode(
    `${newListing.location}, ${newListing.country}`,
  );
  if (location.length > 0) {
    newListing.lat = location[0].latitude;
    newListing.lng = location[0].longitude;
  }
  await newListing.save();
  req.flash("success", "Listing created successfully");
  res.redirect("/listings");
};

// ================= EDIT ROUTE =================

module.exports.edit = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }
  let OriginalImageUrl = listing.image.url;
  OriginalImageUrl = OriginalImageUrl.replace("/upload", "/upload/w_250");
  res.render("listings/update.ejs", { listing, OriginalImageUrl });
};

// ================= SHOW ROUTE =================
module.exports.show = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id).populate({
    path: "reviews",
    populate: {
      path: "author",
    },
  });
  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }
  res.render("listings/show.ejs", { listing });
};

// ================= UPDATE ROUTE =================
module.exports.update = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findByIdAndUpdate(id, req.body.listing, {
    runValidators: true,
    new: true,
  });
  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }
  // ================= IMAGE =================
  if (req.file) {
    listing.image = {
      url: req.file.path,
      filename: req.file.filename,
    };
  }
  // ================= GEOCODING =================
  const location = await geocoder.geocode(
    `${listing.location}, ${listing.country}`,
  );
  if (location.length > 0) {
    listing.lat = location[0].latitude;
    listing.lng = location[0].longitude;
  }
  await listing.save();
  req.flash("success", "Listing updated successfully");
  res.redirect(`/listings/${id}`);
};

// ================= DELETE ROUTE =================
module.exports.destroy = async (req, res) => {
  const { id } = req.params;
  const deletedListing = await Listing.findByIdAndDelete(id);
  console.log("Deleted listing:", deletedListing);
  req.flash("success", "Listing deleted successfully");
  res.redirect("/listings");
};
