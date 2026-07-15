const {login, signup, createByHR} = require("../Controller/auth");
const express = require("express");
const router = express.Router();

router.post("/api/login", login);
router.post("/api/signup", signup);
router.post("/api/createByHR", createByHR);

module.exports = router;