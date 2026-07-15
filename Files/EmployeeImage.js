let multer = require("multer");
let storage1 = multer.diskStorage({
    destination:"employeeProfile",
    filename : function(req,file, cb){
        cb(null, req.file.originalname);
    }
})

let EmployeeProfile = Multer({
    storage : storage1,
}).fields([{name : empImage}]);
