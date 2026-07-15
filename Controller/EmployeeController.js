const Employee_Data = require("../Model/Employee_Schema");
const auth_data = require("../Model/auth_Schema");

const AddEmployee = async (req, res) => {
    let { eid, name, email, phone, address, dob, joining, department, designation } = req.body;


    try {

        let existing_user = await Employee_Data.findOne(
            { $or: 
                [   { email }, 
                    { eid }
                ]
            });
            
        console.log(existing_user);
        if (existing_user) {
            return res
                .status(409)
                .json({ success: false, message: "User Already Exist " });
        }

        let data = await Employee_Data({
            eid,
            name,
            email,
            phone,
            address,
            dob,
            joining,
            department,
            designation
        }).save();

        return res
            .status(201)
            .json({
                succsess: true,
                message: "Registration Successfully",
            });
    }
    catch (error) {
        return res.status(500)
            .message({ success: false, message: "Something Went Wrong" });
    }


};


const FetchEmployee = async (req, res) => {

    // console.log(req.body.email);   
    // let email =req.body.email;


    try {

        // let existing_user = await Employee_Data.findOne({email});
        let existing_user = await Employee_Data.find();
        if (!existing_user) {
            return res
                .status(404)
                .json({ success: false, message: "User Not Found" });
        }
        return res
            .status(201)
            .json({
                succsess: true,
                message: "Registration Successfully",
                data: existing_user,
                count: existing_user.length
            });
    }
    catch (error) {
        return res.status(500)
            .message({ success: false, message: "Something Went Wrong" });
    }

};


const UpdateEmployee = async (req, res) => {
    let { name, email, phone, address, dob, joining, department, designation } = req.body;
    try {
        const cleanEmail = email ? email.trim() : "";
        const emailRegex = new RegExp("^" + cleanEmail + "$", "i");

        let updateFields = { name, email: cleanEmail, phone, address, dob, joining, department, designation };
        Object.keys(updateFields).forEach(key => updateFields[key] === undefined && delete updateFields[key]);

        let update_employee = await Employee_Data.findOneAndUpdate(
            { email: emailRegex },
            { $set: updateFields, $setOnInsert: { email: cleanEmail, name: name || "Employee" } },
            { new: true, upsert: true, runValidators: false }
        );

        let authUpdateFields = { name, email: cleanEmail, phone, address, department, designation };
        Object.keys(authUpdateFields).forEach(key => authUpdateFields[key] === undefined && delete authUpdateFields[key]);
        await auth_data.findOneAndUpdate(
            { email: emailRegex },
            { $set: authUpdateFields }
        );

        return res.status(200).json({
            success: true,
            message: `Record updated successfully for ${cleanEmail}`,
            data: update_employee
        });
    } catch (error) {
        console.error("Error in UpdateEmployee:", error);
        return res.status(500).json({ success: false, message: error.message || "Something went wrong" });
    }
};

const UpdateEmployeebyEID = async (req, res) => {
    let { name, email, phone, address, dob, joining, department, designation } = req.body;
    let { id } = req.params;

    try {
        const cleanEmail = email ? email.trim() : "";
        let updateFields = { name, email: cleanEmail, phone, address, dob, joining, department, designation };
        Object.keys(updateFields).forEach(key => updateFields[key] === undefined && delete updateFields[key]);

        let update_employee = await Employee_Data.findOneAndUpdate(
            { eid: id },
            { $set: updateFields },
            { new: true }
        );

        if (!update_employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        let authUpdateFields = { name, email: cleanEmail, phone, address, department, designation };
        Object.keys(authUpdateFields).forEach(key => authUpdateFields[key] === undefined && delete authUpdateFields[key]);
        const emailRegex = cleanEmail ? new RegExp("^" + cleanEmail + "$", "i") : null;

        await auth_data.findOneAndUpdate(
            emailRegex ? { $or: [{ employeeId: id }, { email: emailRegex }] } : { employeeId: id },
            { $set: authUpdateFields }
        );

        return res.status(200).json({
            success: true,
            message: `Record updated successfully for ${id}`,
            data: update_employee
        });
    } catch (error) {
        console.error("Error updating employee by EID:", error);
        return res.status(500).json({ success: false, message: "Something Went Wrong" });
    }
};

const DeleteEmployee = async (req, res) => {
    const { id } = req.params;

    try {
        const deleteEmployee = await Employee_Data.findOneAndDelete({ eid: id });

        if (!deleteEmployee) {
            return res
                .status(400)
                .json({
                    success: false,
                    message: "Employee Not Found"
                });
        }

        if (deleteEmployee.email) {
            await auth_data.findOneAndDelete({ email: deleteEmployee.email });
        }

        return res
            .status(200)
            .json({
                success: true,
                message: "Employee Data Deleted",
                data: deleteEmployee
            });
    } catch (error) {
        return res
            .status(300)
            .json({
                success: false,
                message: error.message
            });
    }
};

const GetEmployeeProfileByEmail = async (req, res) => {
    const { email } = req.params;
    try {
        const cleanEmail = email ? email.trim() : "";
        const emailRegex = new RegExp("^" + cleanEmail + "$", "i");
        let empUser = await Employee_Data.findOne({ email: emailRegex });
        let authUser = await auth_data.findOne({ email: emailRegex });

        if (!authUser && !empUser) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const mergedProfile = {
            name: (empUser && empUser.name) || (authUser && authUser.name) || "",
            email: (empUser && empUser.email) || (authUser && authUser.email) || email,
            phone: (empUser && empUser.phone) || (authUser && authUser.phone) || "",
            department: (empUser && empUser.department) || (authUser && authUser.department) || "",
            role: (empUser && empUser.designation) || (authUser && authUser.designation) || "Employee",
            designation: (empUser && empUser.designation) || (authUser && authUser.designation) || "Employee",
            address: (empUser && empUser.address) || (authUser && authUser.address) || "",
            avatar: (empUser && empUser.profilePicture) || (authUser && authUser.profilePicture) || ""
        };

        return res.status(200).json({
            success: true,
            data: mergedProfile
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error fetching profile" });
    }
};

const UpdateEmployeeProfileData = async (req, res) => {
    const { email, name, phone, department, role, designation, address, avatar, profilePicture } = req.body;
    try {
        const cleanEmail = email ? email.trim() : "";
        const emailRegex = new RegExp("^" + cleanEmail + "$", "i");
        const pic = avatar || profilePicture || "";
        const roleVal = role || designation || "";

        const updateFieldsAuth = {};
        if (phone !== undefined) updateFieldsAuth.phone = phone;
        if (address !== undefined) updateFieldsAuth.address = address;
        if (pic !== undefined) updateFieldsAuth.profilePicture = pic;

        let updatedAuth = await auth_data.findOneAndUpdate(
            { email: emailRegex },
            { $set: updateFieldsAuth },
            { new: true }
        );

        const fallbackName = (updatedAuth && updatedAuth.name) || name || "Employee";
        const updateFieldsEmp = { ...updateFieldsAuth };

        let updatedEmp = await Employee_Data.findOneAndUpdate(
            { email: emailRegex },
            { 
                $set: updateFieldsEmp, 
                $setOnInsert: { email: cleanEmail, name: fallbackName } 
            },
            { new: true, upsert: true, runValidators: false }
        );

        const finalName = (updatedEmp && updatedEmp.name) || (updatedAuth && updatedAuth.name) || name || "";
        const finalDept = (updatedEmp && updatedEmp.department) || (updatedAuth && updatedAuth.department) || "";
        const finalRole = (updatedEmp && updatedEmp.designation) || (updatedAuth && updatedAuth.designation) || "Employee";

        const resultData = {
            name: finalName,
            email: cleanEmail,
            phone: phone || (updatedEmp && updatedEmp.phone) || "",
            department: finalDept,
            role: finalRole,
            designation: finalRole,
            address: address || (updatedEmp && updatedEmp.address) || "",
            avatar: pic
        };

        return res.status(200).json({
            success: true,
            message: "Profile and Picture updated successfully in Database",
            data: resultData
        });
    } catch (error) {
        console.error("Error updating profile in DB:", error.message, error);
        return res.status(500).json({ success: false, message: error.message || "Error updating profile in database" });
    }
};

module.exports = { AddEmployee, FetchEmployee, UpdateEmployee, UpdateEmployeebyEID, DeleteEmployee, GetEmployeeProfileByEmail, UpdateEmployeeProfileData };