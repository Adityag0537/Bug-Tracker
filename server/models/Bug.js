const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    text:{
      type: String,
      required: true,
    },
    user:{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps:true
  }
);


const bugSchema = new mongoose.Schema(
  {
    title:{
      type: String,
      required: true,
      trim: true
    },
    description:{
      type: String,
      required: true,
    },
    status:{
      type: String,
      enum:["open", "in-progress", "closed"],
      default: "open",
    },
     priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    comments: [commentSchema],
  },

  {
    timestamps:true,
  }
)
module.exports = mongoose.model("Bug", bugSchema);