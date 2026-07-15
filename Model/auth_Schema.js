const mongoose = require("mongoose")
const auth_Schema = mongoose.Schema({
    employeeId: {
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
    password: {
        type: String,
        required: true,
    },
    confirmPassword: {
        type: String,
        required: false,
    },
    designation: {
        type: String,
        required: false,
    },
    phone: {
        type: String,
        required: false,
    },
    department: {
        type: String,
        required: false,
    },
    address: {
        type: String,
        required: false,
    },
    profilePicture: {
        type: String,
        default: "",
    },
})


let auth_data = mongoose.model("auth_data", auth_Schema);

module.exports = auth_data;

