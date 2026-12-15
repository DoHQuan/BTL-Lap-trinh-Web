const express = require("express");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const { default: mongoose } = require("mongoose");
const router = express.Router();

router.post("/", async (request, response) => {});

router.get("/photosOfUser/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      message: "ID không hợp lệ",
    });
  }
  const userExist = await User.exists({_id: id});

  if(!userExist){
    return res.status(400).json({
      "message":"User không tồn tại"
    })
  }
  const photos = await Photo.find({ user_id: id }).populate({
    path: "comments.user_id",
    model: User,
    select: "first_name last_name",
  });
  const result = photos.map((photo) => ({
    _id: photo._id,
    user_id: photo.user_id,
    file_name: photo.file_name,
    date_time: photo.date_time,
    comments: photo.comments.map((cm) => ({
      _id: cm._id,
      comment: cm.comment,
      date_time: cm.date_time,
      user: cm.user_id,
    })),
  }));
  
  return res.status(200).json(result);
});

module.exports = router;
