const mongoose = require("mongoose")

let dotenv = require("dotenv")
dotenv.config();
let mongodb_url = process.env.mongodb_url;

mongoose.connect(mongodb_url)
.then(()=>{
    console.log("Database Connected Successfully");
})
.catch(()=>{
    console.log("Database Not Connected");
})


module.exports = mongoose