const mongoose = require("mongoose")
const Employee_Schema = mongoose.Schema({
    eid: {
        type: String,
        required: false,
    },
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
    phone: {
        type: String,
        required: false,
    },
    address: {
        type: String,
        required: false,
    },
    dob: {
        type: String,
        required: false,
    },
    joining: {
        type: String,
        required: false,
    },
    department: {
        type: String,
        required: false,
    },
    designation: {
        type: String,
        required: false,
    },
    profilePicture: {
        type: String,
        default: "",
    }
})


let Employee_Data = mongoose.model("Employees_Data", Employee_Schema);

module.exports = Employee_Data;