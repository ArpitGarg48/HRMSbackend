let auth_data = require("../Model/auth_Schema")
let Employee_Data = require("../Model/Employee_Schema")
let jwt = require("jsonwebtoken");
let bcrypt = require("bcrypt");

let dotenv = require("dotenv")
dotenv.config();
let SECRET_KEY = process.env.SECRET_KEY || "fallback_secret_key";

const login = async(req,res)=>{
    let {email, password} = req.body;

    try {
        const cleanEmail = email ? email.trim() : "";
        const emailRegex = new RegExp("^" + cleanEmail + "$", "i");
        let existing_user = await auth_data.findOne({ email: emailRegex });

        if(!existing_user){
            return res
                .status(404)
                .json({success : false, message : "User Not Found"});
        }

        let matched_password = await bcrypt.compare(password, existing_user.password);

        if(!matched_password){
            return res.status(401)
                .json({success:false, message: "Invalid Password"});
        }

        let empUser = await Employee_Data.findOne({ email: emailRegex });

        let token = jwt.sign({
            id: existing_user._id,
            email: existing_user.email,
            employeeId: existing_user.employeeId,
            designation: existing_user.designation,
            name: existing_user.name
        }, SECRET_KEY);

        return res.status(200)
            .json({
                success : true, 
                message : "Login Successful",
                token   : token,
                user    : {
                    id: existing_user._id,
                    name: existing_user.name || (empUser && empUser.name) || "",
                    email: existing_user.email,
                    employeeId: existing_user.employeeId || (empUser && empUser.eid) || "",
                    designation: existing_user.designation || (empUser && empUser.designation) || "",
                    phone: existing_user.phone || (empUser && empUser.phone) || "",
                    department: existing_user.department || (empUser && empUser.department) || "",
                    address: existing_user.address || (empUser && empUser.address) || "",
                    avatar: existing_user.profilePicture || (empUser && empUser.profilePicture) || ""
                }
            });

    } catch (error) {
        return res.status(500)
            .json({success:false, message:"Something Went Wrong"});
    }
}

const signup = async(req,res) =>{
    let {name, email, password, confirmPassword, employeeId, designation} = req.body;
    
    try{
        if(password !== confirmPassword){
            return res
                .status(400)
                .json({success:false, message:"Password Doesn't Match"});
        }
        
        let existing_user = await auth_data.findOne({email});
        if(existing_user){
            return res
                .status(409)
                .json({success:false, message:"User Already Exists"});
        }

        let hashPassword = await bcrypt.hash(password,10);
        let hashConfirmPassword = await bcrypt.hash(confirmPassword,10);

        let data = await auth_data({
            employeeId,
            name,
            email,
            password : hashPassword,
            confirmPassword : hashConfirmPassword,
            designation
        }).save();

        let token = jwt.sign({email: data.email, employeeId: data.employeeId, designation: data.designation}, SECRET_KEY);

        return res
            .status(201)
            .json({
                success: true, 
                message : "Registration Successfully",
                token : token,
                user: {
                    name: data.name,
                    email: data.email,
                    employeeId: data.employeeId,
                    designation: data.designation
                }
            });
    }
    catch(error){
        return res.status(500)
                .json({success:false, message:"Something Went Wrong"});
    }
};

const createByHR = async(req, res) => {
    let { employeeId, name, email, password, confirmPassword, designation } = req.body;

    try {
        if (!email || !password || !name) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }

        if (confirmPassword && password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match"
            });
        }

        let existing_user = await auth_data.findOne({ email });
        if (existing_user) {
            return res.status(409).json({
                success: false,
                message: "Account already exists with this email"
            });
        }

        let hashPassword = await bcrypt.hash(password, 10);
        let hashConfirmPassword = confirmPassword ? await bcrypt.hash(confirmPassword, 10) : hashPassword;

        let data = await auth_data({
            employeeId,
            name,
            email,
            password: hashPassword,
            confirmPassword: hashConfirmPassword,
            designation
        }).save();

        await Employee_Data.findOneAndUpdate(
            { email: email },
            { $set: { eid: employeeId, name, email, designation } },
            { upsert: true, new: true }
        );

        return res.status(201).json({
            success: true,
            message: "Employee Account Created Successfully",
            data: {
                id: data._id,
                employeeId: data.employeeId,
                name: data.name,
                email: data.email,
                designation: data.designation
            }
        });
    } catch (error) {
        console.error("Error creating employee account:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

module.exports = { login, signup, createByHR };