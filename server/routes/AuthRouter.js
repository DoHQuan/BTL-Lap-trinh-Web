const express = require("express");
const argon2 = require("argon2");
const User = require("../db/userModel");

const router = express.Router();
const requiredFields = {
  login_name: "Tên đăng nhập",
  first_name: "Tên",
  last_name: "Họ",
  password: "Mật khẩu",
};

router.post("/user", async (req, res, next) => {
  const body = req.body || {};
  for (const [field, label] of Object.entries(requiredFields)) {
    if (typeof body[field] !== "string" || !body[field].trim()) {
      return res.status(400).send(`${label} không được để trống.`);
    }
  }

  const { location = "", description = "", occupation = "" } = body;
  if (![location, description, occupation].every(value => typeof value === "string")) {
    return res.status(400).send("Địa chỉ, mô tả và nghề nghiệp phải là văn bản.");
  }

  const loginName = body.login_name.trim();
  const duplicate = "Tên đăng nhập đã tồn tại. Hãy chọn tên khác.";
  try {
    if (await User.exists({ login_name: loginName })) {
      return res.status(400).send(duplicate);
    }

    const user = await User.create({
      login_name: loginName,
      first_name: body.first_name.trim(),
      last_name: body.last_name.trim(),
      password: await argon2.hash(body.password),
      location: location.trim(),
      description: description.trim(),
      occupation: occupation.trim(),
    });
    return res.status(201).json({
      _id: user._id,
      login_name: user.login_name,
      first_name: user.first_name,
      last_name: user.last_name,
    });
  } catch (error) {
    // Hai yêu cầu trùng tên có thể cùng vượt qua bước kiểm tra ở trên.
    if (error.code === 11000) return res.status(400).send(duplicate);
    return next(error);
  }
});

router.post("/admin/login", async (req, res, next) => {
  const { login_name, password } = req.body || {};
  if (typeof login_name !== "string" || !login_name.trim()) {
    return res.status(400).json({ message: "Hãy nhập tên đăng nhập." });
  }
  if (typeof password !== "string" || !password.trim()) {
    return res.status(400).json({ message: "Hãy nhập mật khẩu." });
  }

  const user = await User.findOne({ login_name: login_name.trim() })
    .select("_id first_name +password")
    .lean();
  if (!user?.password || !(await argon2.verify(user.password, password))) {
    return res.status(400).json({ message: "Tên đăng nhập hoặc mật khẩu không đúng." });
  }

  req.session.regenerate((error) => {
    if (error) return next(error);
    req.session.user = { _id: String(user._id), first_name: user.first_name };
    return res.json(req.session.user);
  });
});

router.post("/admin/logout", (req, res, next) => {
  if (!req.session.user) {
    return res.status(400).json({ message: "Bạn chưa đăng nhập" });
  }
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie("connect.sid");
    return res.json({ message: "Bạn đã đăng xuất" });
  });
});

module.exports = router;
