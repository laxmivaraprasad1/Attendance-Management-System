const express = require("express");
const router = express.Router();
const Student = require("../models/StudentModel");
const Attendance = require("../models/AttendanceModel");
const { verifyToken } = require("../middleware/AuthMiddleware");


router.get("/", verifyToken, async (req, res) => {
  try {
    const student = await Student.findById(req.user.id).select("-password");
    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.status(200).json({
      message: "Student Details fetched successfully",
      student
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch Student Details",
      error: error.message
    });
  }
});


router.get("/attendance", verifyToken, async (req, res) => {
  try {
    const { date, subject, status, studentId } = req.query;
    const filter = {};

    if (date) filter.date = date;
    if (subject) filter.subject = subject;
    if (status) filter.status = status;
    if (studentId) filter.studentId = studentId;

    const records = await Attendance.find(filter).populate("studentId", "name email");

    res.status(200).json({
      message: "Attendance report fetched successfully",
      totalRecords: records.length,
      records
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch attendance report",
      error: error.message
    });
  }
});


router.get("/attendance/summary", verifyToken, async (req, res) => {
  try {
    const { studentId, subject } = req.query;
    const filter = {};
    if (studentId) filter.studentId = studentId;
    if (subject) filter.subject = subject;

    const records = await Attendance.find(filter);
    const totalClasses = records.length;
    const presentCount = records.filter((r) => r.status === "Present").length;
    const absentCount = records.filter((r) => r.status === "Absent").length;

    const percentage =
      totalClasses === 0 ? 0 : Number(((presentCount / totalClasses) * 100).toFixed(2));

    res.status(200).json({
      message: "Attendance summary calculated successfully",
      totalClasses,
      presentCount,
      absentCount,
      percentage
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to calculate attendance summary",
      error: error.message
    });
  }
});

router.get("/attendance/:id", verifyToken, async (req, res) => {
  try {
    const record = await Attendance.findById(req.params.id).populate("studentId", "name email");
    if (!record) {
      return res.status(404).json({
        message: "Attendance record not found"
      });
    }

    res.status(200).json({
      message: "Attendance record fetched successfully",
      record
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch attendance record",
      error: error.message
    });
  }
});


router.delete("/attendance/:id", verifyToken, async (req, res) => {
  try {
    const deleted = await Attendance.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        message: "Attendance record not found"
      });
    }

    res.status(200).json({
      message: "Attendance record deleted successfully",
      deleted
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete attendance record",
      error: error.message
    });
  }
});


router.delete("/attendance", verifyToken, async (req, res) => {
  try {
    const { date, subject } = req.query;
    if (!date && !subject) {
      return res.status(400).json({
        message: "Provide at least a date or subject query to delete records"
      });
    }

    const filter = {};
    if (date) filter.date = date;
    if (subject) filter.subject = subject;

    const result = await Attendance.deleteMany(filter);

    res.status(200).json({
      message: "Matching attendance records deleted",
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete attendance records",
      error: error.message
    });
  }
});

module.exports = router;