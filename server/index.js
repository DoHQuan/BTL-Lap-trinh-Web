const express = require("express");
const app = express();
const cors = require("cors");
const dbConnect = require("./db/dbConnect");
const AuthRouter = require("./routes/AuthRouter");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const session = require("express-session");
const User = require("./db/userModel");
const { default: mongoose } = require("mongoose");
const Photo = require("./db/photoModel");
const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs/promises");

const imageTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "images"));
  },

  filename: (req, file, cb) => {
    const extension = imageTypes[file.mimetype];
    const fileName = crypto.randomUUID() + extension;

    cb(null, fileName);
  },
});

const upload = multer({
  storage: storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    cb(null, Object.hasOwn(imageTypes, file.mimetype));
  },
});

dbConnect();

app.use(cors());
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax" },
  }),
);

app.use(AuthRouter);
app.use((req, res, next) => {
  if (!req.session.user) {
    return res.status(401).json({ message: "Bạn cần đăng nhập" });
  }
  next();
});
app.use("/images", express.static(path.join(__dirname, "images")));

app.post("/photos/new", upload.single("photo"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      message: "Vui lòng chọn một file ảnh hợp lệ",
    });
  }
  try {
    const newPhoto = new Photo({
      file_name: req.file.filename,
      date_time: new Date(),
      user_id: req.session.user._id,
      comments: [],
    });
    await newPhoto.save();
    return res.status(201).json(newPhoto);
  } catch (error) {
    await fs.unlink(req.file.path).catch(console.error);

    return res.status(500).json({
      message: "Không thể lưu ảnh",
    });
  }
});
app.post("/commentsOfPhoto/:photo_id", async (req, res, next) => {
  const { photo_id } = req.params;
  const comment = req.body?.comment;

  if (typeof comment != "string" || !comment.trim()) {
    return res.status(400).json({
      message: "Bình luận không được để trống",
    });
  }

  if (!mongoose.isObjectIdOrHexString(photo_id)) {
    return res.status(400).json({
      message: "ID ảnh không hợp lệ",
    });
  }

  const photo = await Photo.findById(photo_id);
  if (!photo) {
    return res.status(400).json({
      message: "Không tìm thấy ảnh",
    });
  }
  const user = await User.findById(req.session.user._id)
    .select("_id first_name last_name")
    .lean();

  if (!user) {
    return res.status(400).json({
      message: "Người dùng này không tồn tại",
    });
  }

  photo.comments.push({
    comment: comment.trim(),
    user_id: user._id,
  });

  await photo.save();

  const newComment = photo.comments[photo.comments.length - 1];

  return res.status(201).json({
    _id: newComment._id,
    comment: newComment.comment,
    date_time: newComment.date_time,
    user: user,
  });
});

app.get("/admin/session", (req, res) => {
  res.json(req.session.user);
});

app.use("/api/user", UserRouter);
app.use("/api/photo", PhotoRouter);

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "Ảnh không được vượt quá 5 Mb"
          : "File upload không hợp lệ",
    });
  }
  next(error);
});
app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

app.listen(8081, () => {
  console.log("server listening on port 8081");
});
