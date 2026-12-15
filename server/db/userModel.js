const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  first_name: { type: String },
  last_name: { type: String },
  location: { type: String },
  description: { type: String },
  occupation: { type: String },
  login_name: { type: String, trim: true },
  password: { type: String, select: false },
});

// Các tài khoản mẫu cũ có thể chưa có tên đăng nhập.
userSchema.index(
  { login_name: 1 },
  { unique: true, partialFilterExpression: { login_name: { $type: "string" } } }
);

module.exports = mongoose.models.Users || mongoose.model("Users", userSchema);
