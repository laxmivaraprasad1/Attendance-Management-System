const express = require("express");
const router = express.Router();
const Student = require("../models/StudentModel");
const bcrypt = require("bcryptjs");
const { generateToken } = require("../middleware/AuthMiddleware");

router.post("/", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and Password are required"
      });
    }

    const student = await Student.findOne({
      email: email.toLowerCase()
    });

    if (!student) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = await generateToken(student._id, student.name, student.role);

    res.status(200).json({
      message: "Login successful",
      token,
      student: {
        id: student._id,
        name: student.name,
        email: student.email
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Login failed",
      error: error.message
    });
  }
});

module.exports = router;