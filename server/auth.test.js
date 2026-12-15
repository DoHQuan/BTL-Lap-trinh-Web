const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const session = require("express-session");
const { once } = require("node:events");
const { randomUUID } = require("node:crypto");
const User = require("./db/userModel");
const AuthRouter = require("./routes/AuthRouter");

test("registration, password verification and session lifecycle", async t => {
  // Exercise the real Mongoose queries, replacing just the MongoDB collection.
  const users = new Map([["legacy", { login_name: "legacy" }]]);
  t.mock.method(User.collection, "findOne", async ({ login_name }, options) => {
    const user = users.get(login_name);
    if (!user) return null;
    const fields = options.projection;
    if (fields?.first_name) assert.equal(fields.password, 1);
    return { ...user };
  });
  t.mock.method(User.collection, "insertOne", async user => {
    if (user.login_name === "concurrent") throw Object.assign(new Error(), { code: 11000 });
    users.set(user.login_name, user);
    return { acknowledged: true, insertedId: user._id };
  });

  const app = express();
  app.use(express.json());
  app.use(session({ secret: randomUUID(), resave: false, saveUninitialized: false }));
  app.use(AuthRouter);
  app.get("/admin/session", (req, res) => {
    if (!req.session.user) return res.sendStatus(401);
    res.json(req.session.user);
  });
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;
  const post = (url, body, cookie = "") => fetch(base + url, {
    method: "POST", headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify(body),
  });
  const profile = { login_name: " an ", first_name: "An", last_name: "Nguyễn", password: " sample " };
  for (const key of Object.keys(profile)) {
    for (const invalid of ["   ", undefined, 123]) {
      assert.equal((await post("/user", { ...profile, [key]: invalid })).status, 400);
    }
  }
  assert.equal((await post("/user", { ...profile, location: {} })).status, 400);
  const response = await post("/user", profile);
  assert.equal(response.status, 201);
  const data = await response.json();
  assert.equal(data.login_name, "an");
  assert.ok(data._id);
  assert.ok(!("password" in data));
  assert.match(users.get("an").password, /^\$argon2id\$/);
  assert.equal((await post("/user", profile)).status, 400);
  assert.equal((await post("/user", { ...profile, login_name: "concurrent" })).status, 400);
  for (const invalid of [
    { ...profile, password: "sample" }, { ...profile, password: undefined },
    { ...profile, login_name: "legacy" }, { ...profile, login_name: "unknown" },
  ]) {
    assert.equal((await post("/admin/login", invalid)).status, 400);
  }
  const login = await post("/admin/login", profile);
  assert.equal(login.status, 200);
  const expected = { _id: data._id, first_name: "An" };
  assert.deepEqual(await login.json(), expected);
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const getSession = () => fetch(base + "/admin/session", { headers: { cookie } });
  assert.deepEqual(await (await getSession()).json(), expected);
  assert.equal((await post("/admin/logout", {}, cookie)).status, 200);
  assert.equal((await getSession()).status, 401);
});
