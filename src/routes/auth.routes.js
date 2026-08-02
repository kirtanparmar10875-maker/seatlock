// src/routes/auth.routes.js
const express = require("express");
const router = express.Router();
const { registerUser, loginUser } = require("../controllers/auth.controller");
const { registerSchema, loginSchema } = require("../validators/auth.validator");
const validate = require("../middleware/validate.middleware");

router.post("/register", validate(registerSchema), registerUser);
router.post("/login", validate(loginSchema), loginUser);

module.exports = router;