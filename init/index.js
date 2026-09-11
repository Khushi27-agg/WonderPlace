const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wonderplace";

async function main() {
  await mongoose.connect(MONGO_URL);
  console.log("connected to db");
}

const initdb = async () => {
  await Listing.deleteMany({});
  await Listing.insertMany(initData.data);
  console.log("Data initialized successfully");

  mongoose.connection.close();
};

main()
  .then(() => {
    initdb();
  })
  .catch((err) => {
    console.log(err);
  });
