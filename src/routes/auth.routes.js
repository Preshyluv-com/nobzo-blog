const express = require("express");
const { z } = require("zod");
const validate = require("../middleware/validate");
const { register, login } = require("../controllers/auth.controller");

const router = express.Router();

const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(120),
    email: z.string().email(),
    password: z.string().min(6).max(100)
  }),
  query: z.any(),
  params: z.any()
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6).max(100)
  }),
  query: z.any(),
  params: z.any()
});

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);

module.exports = router;
