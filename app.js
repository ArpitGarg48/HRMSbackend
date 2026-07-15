const express = require("express");
const router = require("./Routes/Route");
const cors = require("cors");
const mongoose = require("./Database/db")
const employee_router = require("./Routes/EmployeeRoute")

const app = express()

const path = require("path");

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use((req,res,next)=>{
    console.log("HTTP : " + req.method + req.url);
    next();
})

app.use("/",router)
app.use("/",employee_router)



app.listen(5000,()=>{
    console.log("Server Running on port : http://localhost:5000")
})
