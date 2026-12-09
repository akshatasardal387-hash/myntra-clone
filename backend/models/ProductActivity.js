
const mongoose = require("mongoose");

const ProductActivitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    sessionId: {
      type: String,
      default: null,
    },

    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    viewedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

ProductActivitySchema.index(
  { userId: 1, productId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      userId: { $type: "objectId" },
    },
  }
);

ProductActivitySchema.index(
  { sessionId: 1, productId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sessionId: { $type: "string" },
    },
  }
);

module.exports = mongoose.model(
  "ProductActivity",
  ProductActivitySchema
);
