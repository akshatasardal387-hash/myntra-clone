
const express = require("express");
const Bag = require("../models/Bag");
const router = express.Router();

// Add item to bag
router.post("/", async (req, res) => {
  try {
    const Bags = new Bag(req.body);
    const saveitem = await Bags.save();
    res.status(200).json(saveitem);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
});

// Get bag items
router.get("/:userid", async (req, res) => {
  try {
    const bag = await Bag.find({
      userId: req.params.userid,
    }).populate("productId");

    res.status(200).json(bag);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
});

// Update item quantity
router.put("/:itemid", async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Invalid quantity",
      });
    }

    const updatedItem = await Bag.findByIdAndUpdate(
      req.params.itemid,
      { quantity: quantity },
      { new: true, runValidators: true }
    ).populate("productId");

    if (!updatedItem) {
      return res.status(404).json({
        message: "Bag item not found",
      });
    }

    res.status(200).json(updatedItem);
  } catch (error) {
    console.log("Quantity update error:", error);
    return res.status(500).json({
      message: "Error updating quantity",
    });
  }
});

// Delete item from bag
router.delete("/:itemid", async (req, res) => {
  try {
    await Bag.findByIdAndDelete(req.params.itemid);

    res.status(200).json({
      message: "Item removed from bag",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Error removing item from bag",
    });
  }
});

module.exports = router;
