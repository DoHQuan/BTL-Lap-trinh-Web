const express = require("express");
const User = require("../db/userModel");
const router = express.Router();
const mongoose = require("mongoose");

router.post("/", async (request, response) => {});

router.get("/list", async (request, response) => {
  const users = await User.find().select("_id first_name last_name");
  return response.status(200).json(users);
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  if(!mongoose.isObjectIdOrHexString(id)){
    return res.status(400).json({
        "message":"ID không hợp lệ"
    })
  }
  const user = await User.findById(id).select(
    "_id first_name last_name location description occupation",
  );
  if (!user) {
    return res.status(400).json({
      message: "User không tồn tại",
    });
  }
  return res.status(200).json(user);
});


module.exports = router;
