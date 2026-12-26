const Listing = require("../models/listing");
const Review = require("../models/review");


module.exports.createReview = async (req, res) => {
  try {
    let listing = await Listing.findById(req.params.id);

    if (!listing) {
      req.flash("error", "Listing not found!");
      return res.redirect("/listings");
    }

    let newReview = new Review(req.body.review);
    newReview.author = req.user._id;

    await newReview.validate();

    listing.reviews.push(newReview);
    await newReview.save();
    await listing.save();

    req.flash("success", "New Review Created!");
    return res.redirect(`/listings/${req.params.id}`);

  } catch (err) {
    if (err.name === "ValidationError") {
      req.flash("error", "Please enter a valid review.");
      return res.redirect(`/listings/${req.params.id}`);
    }

    throw err;
  }
};


module.exports.destroyReview = async(req,res) => {
    let {id, reviewId} = req.params;

    await Listing.findByIdAndUpdate(id, { $pull: {reviews: reviewId}})
    await Review.findByIdAndDelete(reviewId);
    req.flash("success", "Review Deleted !");
    res.redirect(`/listings/${id}`);
   
  };