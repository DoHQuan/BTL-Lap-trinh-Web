import { fireEvent, render, screen, within } from "@testing-library/react";
import App from "./App";

const originalFetch = global.fetch;
const user = { _id: "abc", first_name: "An", last_name: "Nguyễn", login_name: "an" };

function reply(status, data) {
  return { ok: status < 400, status, json: async () => data, text: async () => data };
}

beforeEach(() => {
  global.fetch = jest.fn(async url => {
    if (url === "/admin/session") return reply(401, {});
    if (url === "/api/user/list") return reply(200, [user]);
    if (url === "/api/user/abc") return reply(200, user);
    throw new Error("Unexpected request " + url);
  });
});

afterEach(() => {
  global.fetch = originalFetch;
});

function fill(form, name, value) {
  fireEvent.change(form.elements.namedItem(name), { target: { value } });
}

test("validates confirmation, shows duplicate error, then clears registration and logs in", async () => {
  render(<App />);
  const register = await screen.findByRole("form", { name: "Tạo tài khoản" });
  const login = screen.getByRole("form", { name: "Đăng nhập" });
  for (const form of [register, login]) {
    expect(form.elements.password).toHaveAttribute("type", "password");
  }
  expect(register.elements.confirmPassword).toHaveAttribute("type", "password");
  const fields = {
    login_name: "an", password: "test password", first_name: "An", last_name: "Nguyễn",
    location: "Hà Nội", description: "Xin chào", occupation: "Sinh viên",
  };
  for (const [key, value] of Object.entries(fields)) fill(register, key, value);
  fill(register, "confirmPassword", "typo");
  const submit = within(register).getByRole("button", { name: "Register Me" });
  fireEvent.click(submit);
  expect(screen.getByRole("alert")).toHaveTextContent("không trùng khớp");
  expect(global.fetch).toHaveBeenCalledTimes(1);

  fill(register, "confirmPassword", fields.password);
  global.fetch.mockResolvedValueOnce(reply(400, "Tên đăng nhập đã tồn tại."));
  fireEvent.click(submit);
  expect(await screen.findByText("Tên đăng nhập đã tồn tại.")).toBeInTheDocument();
  expect(register.elements.first_name).toHaveValue("An");

  global.fetch.mockResolvedValueOnce(reply(201, user));
  fireEvent.click(submit);
  expect(await screen.findByRole("status")).toHaveTextContent("Đã tạo tài khoản an");
  const [url, options] = global.fetch.mock.calls.at(-1);
  expect(url).toBe("/user");
  expect(options.method).toBe("POST");
  expect(JSON.parse(options.body)).toEqual(fields);
  for (const input of register.querySelectorAll("input, textarea")) expect(input).toHaveValue("");
  expect(login.elements.login_name).toHaveValue("an");

  fill(login, "password", fields.password);
  global.fetch.mockResolvedValueOnce(reply(200, { _id: user._id, first_name: user.first_name }));
  fireEvent.click(within(login).getByRole("button", { name: "Login" }));
  expect(await screen.findByText("Hi An")).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith("/admin/login", expect.objectContaining({
    method: "POST", body: JSON.stringify({ login_name: "an", password: fields.password }),
  }));
  expect(await screen.findByText("Xem ảnh")).toBeInTheDocument();
});
