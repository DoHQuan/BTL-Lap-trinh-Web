# Photo Sharing · Đỗ Hà Quân

[Mở trên StackBlitz](https://stackblitz.com/github/DoHQuan/BTL-Lap-trinh-Web/tree/stackblitz?file=README.md) · [Mã nguồn MERN trên GitHub](https://github.com/DoHQuan/BTL-Lap-trinh-Web/tree/main)

## Dùng thử ngay

Trong **Preview**, đăng nhập bằng **demo** với mật khẩu **demo123**. Chọn **Xem ảnh** để bình luận hoặc **Add Photo** để đăng ảnh. Chọn **Logout** rồi **Register Me** để thử tạo tài khoản mới. Chỉ dùng dữ liệu thử nghiệm.

Để chỉnh giao diện đăng nhập và đăng ký, mở `src/components/LoginRegister/styles.css`. Khi hai form đang hiển thị, Preview tự đọc lại file CSS sau khi bạn lưu. Các thay đổi trong JSX cần build lại.

Bản StackBlitz mở giao diện React đã build từ thư mục `src`. Lệnh `node preview/server.cjs` khởi chạy API Node.js với 6 người dùng và 12 ảnh mẫu. Dữ liệu mới được giữ trong bộ nhớ và mất khi server khởi động lại. Bản thử dùng PBKDF2 và không cần thông tin đăng nhập MongoDB.

Mã nguồn đầy đủ của backend Express, MongoDB và Argon2id nằm trong thư mục `server`. Hướng dẫn chạy bản đầy đủ trên máy ở bên dưới.

---

# Photo Sharing • Bài tập lớn Lập trình Web

Ứng dụng React và Express cho phép đăng ký, đăng nhập, xem ảnh, đăng ảnh và bình luận. Backend dùng MongoDB và lưu file ảnh trong `server/images`.

## Chạy dự án trên máy

Dùng Node.js 24, npm và một cơ sở dữ liệu MongoDB riêng. Mở hai terminal tại thư mục gốc của kho.

**Terminal 1 — Backend**

```powershell
cd server
npm install
Copy-Item .env.example .env
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Khi thiết lập lần đầu, điền chuỗi kết nối MongoDB vào `DB_URL` và kết quả lệnh cuối vào `SESSION_SECRET` trong `server/.env`. Giữ kín file này. Chạy `npm start` tại `server` để mở API ở cổng 8081.

**Terminal 2 — Frontend**

```powershell
npm install
npm start
```

Mở [localhost:3000](http://localhost:3000), chọn **Register Me** để tạo tài khoản rồi đăng nhập. Dùng **Add Photo** để tải ảnh JPEG, PNG hoặc WebP lên.

**Lưu ý về dữ liệu mẫu** — Script `server/db/dbLoad.js` xóa dữ liệu người dùng, ảnh và bình luận trước khi nạp mẫu. Chỉ chạy trên cơ sở dữ liệu thử nghiệm có thể xóa. Tài khoản mẫu chưa có mật khẩu, hãy đăng ký tài khoản mới để đăng nhập.

---

# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
