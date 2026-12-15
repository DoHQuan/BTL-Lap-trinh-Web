import { useRef, useState } from "react";
import "./styles.css";

function postJson(url, data) {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export default function LoginRegister({ onLogin }) {
  const loginPassword = useRef(null);
  const [loginName, setLoginName] = useState("");
  const [loginError, setLoginError] = useState("");
  const [registerError, setRegisterError] = useState("");
  const [success, setSuccess] = useState("");
  const [pending, setPending] = useState("");

  async function handleLogin(event) {
    event.preventDefault();
    if (pending) return;
    const password = loginPassword.current.value;
    setLoginError("");
    setPending("login");
    try {
      const response = await postJson("/admin/login", { login_name: loginName, password });
      if (response.status >= 500) {
        setLoginError("Máy chủ chưa thể xử lý đăng nhập. Hãy thử lại sau.");
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        setLoginError(data.message || "Đăng nhập thất bại.");
        return;
      }
      onLogin(data);
    } catch {
      setLoginError("Không kết nối được với máy chủ.");
    } finally {
      setPending("");
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const { confirmPassword, ...user } = Object.fromEntries(new FormData(form));
    setRegisterError("");
    setSuccess("");

    if (user.password !== confirmPassword) {
      setRegisterError("Hai mật khẩu không trùng khớp. Hãy nhập lại mật khẩu.");
      return;
    }

    setPending("register");
    try {
      const response = await postJson("/user", user);
      if (!response.ok) {
        setRegisterError(response.status === 400
          ? await response.text()
          : "Máy chủ chưa thể tạo tài khoản. Hãy thử lại sau.");
        return;
      }
      const data = await response.json();
      form.reset();
      loginPassword.current.value = "";
      setLoginName(data.login_name);
      setLoginError("");
      setSuccess(`Đã tạo tài khoản ${data.login_name}. Hãy nhập mật khẩu để đăng nhập.`);
    } catch {
      setRegisterError("Không kết nối được với máy chủ.");
    } finally {
      setPending("");
    }
  }

  return (
    <main className="auth-panel">
      <form aria-labelledby="login-heading" onSubmit={handleLogin} className="auth-login">
        <h2 id="login-heading">Đăng nhập</h2>
        <div className="auth-fields">
          <div className="auth-field">
            <label htmlFor="login-name">Tên đăng nhập</label>{" "}
            <input id="login-name" name="login_name" autoComplete="username" required
              value={loginName} onChange={event => setLoginName(event.target.value)} />
          </div>
          <div className="auth-field">
            <label htmlFor="login-password">Mật khẩu</label>{" "}
            <input id="login-password" name="password" type="password" autoComplete="current-password"
              ref={loginPassword} required />
          </div>
        </div>
        {loginError && <p role="alert">{loginError}</p>}
        <button type="submit" disabled={!!pending}>
          {pending === "login" ? "Đang đăng nhập…" : "Login"}
        </button>
      </form>

      <form aria-labelledby="register-heading" onSubmit={handleRegister} className="auth-register">
        <h2 id="register-heading">Tạo tài khoản</h2>
        <p className="auth-hint">Các trường có dấu * là bắt buộc.</p>
        <div className="auth-fields">
          <div className="auth-field">
            <label htmlFor="register-login_name">Tên đăng nhập *</label>{" "}
            <input id="register-login_name" name="login_name" autoComplete="username" required />
          </div>
          <div className="auth-field">
            <label htmlFor="register-last_name">Họ *</label>{" "}
            <input id="register-last_name" name="last_name" autoComplete="family-name" required />
          </div>
          <div className="auth-field">
            <label htmlFor="register-first_name">Tên *</label>{" "}
            <input id="register-first_name" name="first_name" autoComplete="given-name" required />
          </div>
          <div className="auth-field">
            <label htmlFor="register-password">Mật khẩu *</label>{" "}
            <input id="register-password" name="password" type="password" autoComplete="new-password" required />
          </div>
          <div className="auth-field">
            <label htmlFor="register-confirmPassword">Nhập lại mật khẩu *</label>{" "}
            <input id="register-confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required />
          </div>
          <div className="auth-field">
            <label htmlFor="register-location">Địa chỉ</label>{" "}
            <input id="register-location" name="location" autoComplete="address-level2" />
          </div>
          <div className="auth-field">
            <label htmlFor="register-occupation">Nghề nghiệp</label>{" "}
            <input id="register-occupation" name="occupation" autoComplete="organization-title" />
          </div>
          <div className="auth-field">
            <label htmlFor="register-description">Giới thiệu bản thân</label>{" "}
            <textarea id="register-description" name="description" rows="2" />
          </div>
        </div>
        {registerError && <p role="alert">{registerError}</p>}
        {success && <p role="status">{success}</p>}
        <button type="submit" disabled={!!pending}>
          {pending === "register" ? "Đang tạo tài khoản…" : "Register Me"}
        </button>
      </form>
    </main>
  );
}
