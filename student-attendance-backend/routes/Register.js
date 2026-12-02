const express = require("express");
const router = express.Router();
const Student = require("../models/StudentModel");
const Attendance = require("../models/AttendanceModel");
const bcrypt = require("bcryptjs");
const { generateToken, verifyToken } = require("../middleware/AuthMiddleware");


router.post("/", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All required fields must be provided"
      });
    }

    const existingStudent = await Student.findOne({
      email: email.toLowerCase()
    });

    if (existingStudent) {
      return res.status(409).json({
        message: "Student already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const student = new Student({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || "student"
    });

    await student.save();
    const token = await generateToken(student._id, student.name, student.role);

    res.status(201).json({
      message: "Registration successful",
      token,
      student: {
        id: student._id,
        name: student.name,
        email: student.email
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Registration failed",
      error: error.message
    });
  }
});


router.post("/attendance", verifyToken, async (req, res) => {
  try {
    const { studentId, date, subject, status, remarks } = req.body;
    if (!studentId || !date || !subject || !status) {
      return res.status(400).json({
        message: "All required fields must be provided"
      });
    }

    const existing = await Attendance.findOne({ studentId, date, subject });
    if (existing) {
      return res.status(409).json({
        message: "Attendance already marked for this student, date, and subject"
      });
    }

    const attendance = new Attendance({
      studentId,
      date,
      subject,
      status,
      remarks: remarks || ""
    });

    await attendance.save();

    res.status(201).json({
      message: "Attendance marked successfully",
      attendance
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to mark attendance",
      error: error.message
    });
  }
});


router.post("/attendance/bulk", verifyToken, async (req, res) => {
  try {
    const { date, subject, records } = req.body;
    if (!date || !subject || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({
        message: "Date, subject, and a non-empty records array are required"
      });
    }

    const docs = records.map((item) => ({
      studentId: item.studentId,
      date,
      subject,
      status: item.status,
      remarks: item.remarks || ""
    }));

    const inserted = await Attendance.insertMany(docs, { ordered: false });

    res.status(201).json({
      message: "Bulk attendance marked successfully",
      count: inserted.length,
      inserted
    });
  } catch (error) {
    res.status(500).json({
      message: "Bulk attendance completed with errors or duplicates",
      error: error.message
    });
  }
});


router.put("/attendance/:id", verifyToken, async (req, res) => {
  try {
    const { status, remarks } = req.body;
    const updateData = {};
    if (status) updateData.status = status;
    if (remarks !== undefined) updateData.remarks = remarks;

    const updatedAttendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!updatedAttendance) {
      return res.status(404).json({
        message: "Attendance record not found"
      });
    }

    res.status(200).json({
      message: "Attendance updated successfully",
      updatedAttendance
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update attendance",
      error: error.message
    });
  }
});

module.exports = router;