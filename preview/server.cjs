// Standalone StackBlitz preview. The full Express/MongoDB app lives in ../server.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { promisify } = require("node:util");
const models = require("../server/modelData/models");
const derive = promisify(crypto.pbkdf2);
const id = () => crypto.randomBytes(12).toString("hex");
const users = models.userListModel().map(u => ({ ...u }));
const photos = users.flatMap(u => models.photoOfUserModel(u._id))
  .map(p => ({ ...p, comments: [...(p.comments || [])] }));
const passwords = new Map();
const sessions = new Map();
const uploads = new Map();
const types = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

function summary({ _id, first_name, last_name }) {
  return { _id, first_name, last_name };
}

async function addLogin(name, password, user) {
  const salt = crypto.randomBytes(16);
  const hash = await derive(password, salt, 600000, 32, "sha256");
  if (passwords.has(name)) return false;
  passwords.set(name, { salt, hash, user });
  return true;
}

async function serve(req, res) {
  const url = new URL(req.url, "http://localhost");
  const route = url.pathname;
  const get = req.method === "GET";
  const post = req.method === "POST";
  function reply(status, data, type = "application/json") {
    res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
    res.end(type === "application/json" ? JSON.stringify(data) : data);
  }
  const fail = (status, message) => reply(status, { message });
  if (get && route === "/src/components/LoginRegister/styles.css") {
    const css = path.join(__dirname, "..", "src/components/LoginRegister/styles.css");
    return reply(200, fs.existsSync(css) ? fs.readFileSync(css) : "", "text/css; charset=utf-8");
  }
  if (get && /^\/static\/(js|css)\/[\w.-]+\.(js|css)$/.test(route)) {
    const asset = path.join(__dirname, route);
    if (!fs.existsSync(asset)) return fail(404, "Không tìm thấy file.");
    return reply(200, fs.readFileSync(asset), route.endsWith(".js") ? "text/javascript" : "text/css");
  }
  if (get && /^\/(login|users(\/[\w-]+)?|photos\/[\w-]+)?$/.test(route)) {
    return reply(200, fs.readFileSync(path.join(__dirname, "index.html")), "text/html; charset=utf-8");
  }

  const sid = req.headers.cookie?.match(/(?:^|;\s*)photoSession=([a-f0-9]+)/)?.[1];
  const current = sessions.get(sid);
  const contentType = req.headers["content-type"] || "";
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 6 * 1024 * 1024) return fail(400, "Ảnh vượt quá 5 MB.");
    chunks.push(chunk);
  }
  const buffer = Buffer.concat(chunks);
  const data = contentType.includes("application/json") ? JSON.parse(buffer.toString()) : {};
  const name = typeof data.login_name === "string" ? data.login_name.trim() : "";
  if (post && route === "/user") {
    const invalid = msg => reply(400, msg, "text/plain; charset=utf-8");
    for (const [key, label] of Object.entries({
      login_name: "Tên đăng nhập", first_name: "Tên", last_name: "Họ", password: "Mật khẩu"
    })) {
      if (typeof data[key] !== "string" || !data[key].trim()) return invalid(label + " không được để trống.");
    }
    const user = { _id: id(), first_name: data.first_name.trim(), last_name: data.last_name.trim() };
    for (const key of ["location", "description", "occupation"]) user[key] = String(data[key] || "").trim();
    if (!await addLogin(name, data.password, user)) return invalid("Tên đăng nhập đã tồn tại.");
    users.push(user);
    return reply(201, { ...summary(user), login_name: name });
  }
  if (post && route === "/admin/login") {
    const account = passwords.get(name);
    if (!account || typeof data.password !== "string" ||
        !crypto.timingSafeEqual(account.hash, await derive(data.password, account.salt, 600000, 32, "sha256"))) {
      return fail(400, "Tên đăng nhập hoặc mật khẩu không đúng.");
    }
    const token = crypto.randomBytes(32).toString("hex");
    sessions.delete(sid);
    sessions.set(token, account.user);
    const flags = req.headers.host?.startsWith("localhost") || req.headers.host?.startsWith("127.")
      ? "SameSite=Lax" : "Secure; SameSite=None; Partitioned";
    res.setHeader("Set-Cookie", "photoSession=" + token + "; Path=/; HttpOnly; " + flags);
    return reply(200, summary(account.user));
  }
  if (post && route === "/admin/logout") {
    if (!sessions.delete(sid)) return fail(400, "Bạn chưa đăng nhập.");
    return reply(200, { message: "Đã đăng xuất." });
  }
  if (!current) return fail(401, "Bạn cần đăng nhập.");
  if (get && route === "/admin/session") return reply(200, summary(current));
  if (get && route === "/api/user/list") return reply(200, users.map(summary));
  const key = route.split("/").pop();
  if (get && route.startsWith("/api/user/")) {
    const user = users.find(u => u._id === key);
    return user ? reply(200, user) : fail(404, "Không tìm thấy người dùng.");
  }
  if (get && route.startsWith("/api/photo/photosOfUser/")) {
    return reply(200, photos.filter(p => p.user_id === key));
  }
  if (get && route.startsWith("/images/")) {
    const upload = uploads.get(key);
    if (upload) return reply(200, upload.bytes, upload.type);
    if (photos.some(p => p.file_name === key)) {
      return reply(200, fs.readFileSync(path.join(__dirname, "../server/images", key)), "image/jpeg");
    }
  }
  if (post && route.startsWith("/commentsOfPhoto/")) {
    const photo = photos.find(p => p._id === key);
    if (!photo || typeof data.comment !== "string" || !data.comment.trim()) return fail(400, "Bình luận không hợp lệ.");
    const comment = { _id: id(), comment: data.comment.trim(), user: summary(current), date_time: new Date() };
    photo.comments.push(comment);
    return reply(201, comment);
  }
  if (post && route === "/photos/new") {
    if (!contentType.startsWith("multipart/form-data")) return fail(400, "Chưa có ảnh.");
    const form = await new Response(buffer, { headers: { "Content-Type": contentType } }).formData();
    const file = form.get("photo");
    if (!file || !file.size || !Object.hasOwn(types, file.type)) return fail(400, "Hãy chọn ảnh JPEG, PNG hoặc WebP.");
    if (file.size > 5 * 1024 * 1024) return fail(400, "Ảnh vượt quá 5 MB.");
    const file_name = id() + types[file.type];
    uploads.set(file_name, { type: file.type, bytes: Buffer.from(await file.arrayBuffer()) });
    const photo = { _id: id(), user_id: current._id, date_time: new Date(), file_name, comments: [] };
    photos.unshift(photo);
    return reply(201, photo);
  }
  return fail(404, "Không tìm thấy.");
}

async function start() {
  await addLogin("demo", "demo123", users.find(user => user.first_name === "Rey"));
  const port = Number(process.env.PORT || 3000);
  const server = http.createServer((req, res) => serve(req, res).catch(error => {
    console.error(error.message);
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Không thể xử lý yêu cầu." }));
  }));
  return server.listen(port, "0.0.0.0", () => console.log("Photo Sharing: http://localhost:" + server.address().port));
}
if (require.main === module) start();
module.exports = start;
