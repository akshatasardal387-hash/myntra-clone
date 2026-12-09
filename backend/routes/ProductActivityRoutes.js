
const express = require("express");
const mongoose = require("mongoose");
const ProductActivity = require("../models/ProductActivity");
const Product = require("../models/Product");

const router = express.Router();

// Save or update recently viewed product
router.post("/view", async (req, res) => {
  try {
    const { userId, sessionId, productId } = req.body;

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Valid productId is required" });
    }

    if (!userId && !sessionId) {
      return res.status(400).json({
        message: "userId or sessionId is required",
      });
    }

    if (userId && !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid userId" });
    }

    if (!userId && (typeof sessionId !== "string" || !sessionId.trim())) {
      return res.status(400).json({ message: "Valid sessionId is required" });
    }

    const productExists = await Product.findById(productId);

    if (!productExists) {
      return res.status(404).json({ message: "Product not found" });
    }

    const filter = userId
      ? { userId, productId }
      : { sessionId, productId };

    const activity = await ProductActivity.findOneAndUpdate(
      filter,
      {
        $set: {
          userId: userId || null,
          sessionId: userId ? null : sessionId,
          viewedAt: new Date(),
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    const historyFilter = userId ? { userId } : { sessionId };

    const activities = await ProductActivity.find(historyFilter)
      .sort({ viewedAt: -1, _id: -1 });

    if (activities.length > 20) {
      await ProductActivity.deleteMany({
        _id: { $in: activities.slice(20).map((item) => item._id) },
      });
    }

    return res.status(200).json({
      message: "Product activity saved successfully",
      activity,
    });
  } catch (error) {
    console.error("Product activity error:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
});

// Merge guest history into logged-in user's history
router.post("/merge", async (req, res) => {
  try {
    const { userId, sessionId } = req.body;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Valid userId is required" });
    }

    if (typeof sessionId !== "string" || !sessionId.trim()) {
      return res.status(400).json({ message: "Valid sessionId is required" });
    }

    const guestActivities = await ProductActivity.find({ sessionId });
    const userActivities = await ProductActivity.find({ userId });

    // Keep the latest view for each unique product
    const historyMap = new Map();

    [...userActivities, ...guestActivities].forEach((item) => {
      const productKey = item.productId.toString();
      const existing = historyMap.get(productKey);

      if (!existing || item.viewedAt > existing.viewedAt) {
        historyMap.set(productKey, item);
      }
    });

    const mergedHistory = [...historyMap.values()]
      .sort((a, b) => new Date(b.viewedAt) - new Date(a.viewedAt))
      .slice(0, 20);

    // Remove old guest and user records before saving merged records
    await ProductActivity.deleteMany({
      $or: [{ userId }, { sessionId }],
    });

    if (mergedHistory.length > 0) {
      await ProductActivity.insertMany(
        mergedHistory.map((item) => ({
          userId,
          sessionId: null,
          productId: item.productId,
          viewedAt: item.viewedAt,
        }))
      );
    }

    return res.status(200).json({
      message: "Guest history merged successfully",
      totalProducts: mergedHistory.length,
    });
  } catch (error) {
    console.error("Merge activity error:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
});

// Get recently viewed products
router.get("/:identifier", async (req, res) => {
  try {
    const { identifier } = req.params;
    const isUserId = mongoose.Types.ObjectId.isValid(identifier);

    const filter = isUserId
      ? { userId: identifier }
      : { sessionId: identifier };

    const activities = await ProductActivity.find(filter)
      .populate("productId")
      .sort({ viewedAt: -1, _id: -1 })
      .limit(20);

    return res.status(200).json({
      message: "Recently viewed products fetched successfully",
      products: activities,
    });
  } catch (error) {
    console.error("Get activity error:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
});

module.exports = router;