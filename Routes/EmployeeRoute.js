const {AddEmployee, FetchEmployee,UpdateEmployee,UpdateEmployeebyEID, DeleteEmployee, GetEmployeeProfileByEmail, UpdateEmployeeProfileData} = require("../Controller/EmployeeController");
const express = require("express");
const employee_router = express.Router();

employee_router.post("/api/post/employee",AddEmployee);
employee_router.get("/api/get/employee",FetchEmployee);
employee_router.put("/api/update/employee/byemail",UpdateEmployee);
employee_router.put("/api/update/employee/byeid/:id",UpdateEmployeebyEID);
employee_router.delete("/api/delete/employee/:id",DeleteEmployee);

employee_router.get("/api/employee/profile/:email", GetEmployeeProfileByEmail);
employee_router.put("/api/employee/profile", UpdateEmployeeProfileData);

module.exports = employee_router;