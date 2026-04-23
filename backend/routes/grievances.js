const express = require("express");
const Grievance = require("../models/Grievance");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// All grievance routes are protected - only logged-in users can manage grievances
router.use(authMiddleware);

// POST /api/grievances - Submit a new grievance
router.post("/", async (req, res) => {
  try {
    const { title, description, category } = req.body;

    const grievance = new Grievance({
      title,
      description,
      category,
      studentId: req.studentId,
    });

    await grievance.save();
    res.status(201).json({ message: "Grievance submitted successfully", grievance });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// GET /api/grievances/search?title=xyz - Search grievances by title
router.get("/search", async (req, res) => {
  try {
    const { title } = req.query;
    const grievances = await Grievance.find({
      studentId: req.studentId,
      title: { $regex: title, $options: "i" },
    });
    res.json(grievances);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// GET /api/grievances - View all grievances of logged-in student
router.get("/", async (req, res) => {
  try {
    const grievances = await Grievance.find({ studentId: req.studentId }).sort({
      date: -1,
    });
    res.json(grievances);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// GET /api/grievances/:id - View grievance by ID
router.get("/:id", async (req, res) => {
  try {
    const grievance = await Grievance.findOne({
      _id: req.params.id,
      studentId: req.studentId,
    });

    if (!grievance) {
      return res.status(404).json({ message: "Grievance not found" });
    }

    res.json(grievance);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// PUT /api/grievances/:id - Update grievance
router.put("/:id", async (req, res) => {
  try {
    const { title, description, category, status } = req.body;

    const grievance = await Grievance.findOneAndUpdate(
      { _id: req.params.id, studentId: req.studentId },
      { title, description, category, status },
      { new: true, runValidators: true }
    );

    if (!grievance) {
      return res.status(404).json({ message: "Grievance not found" });
    }

    res.json({ message: "Grievance updated successfully", grievance });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// DELETE /api/grievances/:id - Delete grievance
router.delete("/:id", async (req, res) => {
  try {
    const grievance = await Grievance.findOneAndDelete({
      _id: req.params.id,
      studentId: req.studentId,
    });

    if (!grievance) {
      return res.status(404).json({ message: "Grievance not found" });
    }

    res.json({ message: "Grievance deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
