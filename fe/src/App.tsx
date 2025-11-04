import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthLayout } from "./layouts/AuthenticatedLayout";
import { UnauthLayout } from "./layouts/UnauthenticatedLayout";
import HomePage from "./pages/Home";
import LoginPage from "./pages/Login";
import Profile from "./pages/Profile";
import PopularFill from "./pages/PopularFill";
import AllPost from "./pages/AllPost";
import AddPost from "./pages/AddPost";
import Notifications from "./pages/Notifications";
import DetaillPost from "./pages/DetaillPost";
import Explore from "./pages/Explore";
import UserDetail from "./pages/UserDetail";

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <AuthLayout headerTitle="Trang chủ">
                <HomePage />
              </AuthLayout>
            }
          />
          <Route
            path="/popular"
            element={
              <AuthLayout headerTitle="Xu hướng">
                <PopularFill />
              </AuthLayout>
            }
          />
          <Route
            path="/all"
            element={
              <AuthLayout headerTitle="Tất cả bài viết">
                <AllPost />
              </AuthLayout>
            }
          />
          <Route
            path="/add-post"
            element={
              <AuthLayout headerTitle="Thêm bài viết">
                <AddPost />
              </AuthLayout>
            }
          />
          <Route
            path="/notifications"
            element={
              <AuthLayout headerTitle="Thông báo">
                <Notifications />
              </AuthLayout>
            }
          />
          <Route
            path="/post/:id"
            element={
              <AuthLayout headerTitle="Chi tiết bài viết">
                <DetaillPost />
              </AuthLayout>
            }
          />
          <Route
            path="/user-detail"
            element={
              <AuthLayout headerTitle="Chi tiết người dùng">
                <UserDetail />
              </AuthLayout>
            }
          />
          <Route
            path="/profile"
            element={
              <AuthLayout headerTitle="Hồ sơ">
                <Profile />
              </AuthLayout>
            }
          />
          <Route
            path="/explore"
            element={
              <AuthLayout headerTitle="Khám phá">
                <Explore />
              </AuthLayout>
            }
          />
          <Route
            path="/login"
            element={
              <UnauthLayout headerTitle="Đăng nhập" showBack>
                <LoginPage />
              </UnauthLayout>
            }
          />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
