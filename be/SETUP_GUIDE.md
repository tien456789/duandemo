# 🚀 Reddit-like Social Media API - Setup Guide

## 📋 Tổng quan

Đây là một ứng dụng mạng xã hội hoàn chỉnh giống Reddit với đầy đủ tính năng:

### ✨ Tính năng chính

#### 👤 **User Features**

- ✅ Đăng ký/Đăng nhập với JWT
- ✅ Profile với avatar, banner, bio
- ✅ Điểm uy tín (reputation) dựa trên votes
- ✅ Followers/Following system
- ✅ Xem lịch sử bài viết
- ✅ Lưu bài viết (saved posts)
- ✅ Xem bài viết đã vote (upvoted/downvoted)
- ✅ Đổi avatar, banner, tên, bio
- ✅ Đổi email với xác minh OTP (SMTP)
- ✅ Đổi mật khẩu (cần mật khẩu cũ)
- ✅ Quên mật khẩu (reset với email)

#### 📝 **Posts Features**

- ✅ Tạo bài viết với title, content, url
- ✅ Hỗ trợ nhiều ảnh/video per post
- ✅ Đăng bài trong nhóm hoặc cá nhân
- ✅ Ranking algorithms:
  - **Hot**: Bài đang hot (votes + time decay + comments)
  - **New**: Bài mới nhất
  - **Top**: Bài có nhiều upvote nhất
  - **Rising**: Bài đang tăng tương tác nhanh
- ✅ Personalized feed (từ followed users & joined groups)
- ✅ View tracking
- ✅ Xóa bài viết (chỉ author)

#### 💬 **Comments Features**

- ✅ Comment với nested replies (unlimited depth)
- ✅ Hỗ trợ ảnh trong comment
- ✅ Upvote/Downvote comments
- ✅ Sắp xếp theo votes
- ✅ Load more replies

#### 🏘️ **Groups/Communities Features**

- ✅ Tạo nhóm public/private
- ✅ Thay đổi avatar, banner, tên nhóm (admin)
- ✅ Join/Leave nhóm
- ✅ Đăng bài trong nhóm
- ✅ Public groups: đăng bài không cần join
- ✅ Private groups: phải join mới đăng bài
- ✅ Xem danh sách members
- ✅ View các bài viết trong nhóm với sorting

#### 👍 **Vote System & Reputation**

- ✅ Upvote/Downvote posts & comments
- ✅ Tự động cập nhật reputation của author
- ✅ +1 reputation cho upvote, -1 cho downvote
- ✅ Tự động cập nhật hotScore và risingScore

#### 🔔 **Notifications**

- ✅ Thông báo bài viết mới trong nhóm
- ✅ Thông báo từ followed users
- ✅ Thông báo comment, vote, follow
- ✅ Mark as read/unread
- ✅ Delete notifications

#### 💬 **Chat System**

- ✅ Tạo phòng chat riêng bằng username
- ✅ Gửi tin nhắn realtime
- ✅ Xem lịch sử chat
- ✅ Danh sách các phòng chat

---

## 🛠️ Setup Instructions

### 1️⃣ Prerequisites

```bash
- Node.js >= 16
- MySQL database
- SMTP email account (Gmail recommended)
```

### 2️⃣ Environment Setup

Copy `.env.example` to `.env` và cập nhật các giá trị:

```bash
cp env.example .env
```

**Cấu hình `.env`:**

```env
# Database
DATABASE_URL="mysql://username:password@localhost:3306/reddit_clone_db"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-this"
JWT_REFRESH_SECRET="your-refresh-secret-key-change-this"

# Server
PORT=3000
NODE_ENV=development
APP_BASE_URL="http://localhost"

# SMTP Email
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="Your App <your-email@gmail.com>"
```

### 3️⃣ Installation

```bash
# Install dependencies
npm install

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database with sample data
npm run prisma:seed
```

### 4️⃣ Run Application

```bash
# Development mode
npm run dev

# Production mode
npm run prod
```

Server sẽ chạy tại: `http://localhost:3000`

---

## 📚 API Documentation

Swagger documentation: `http://localhost:3000/api-docs`

API base URL: `http://localhost:3000/api/v1/development`

---

## 🔐 Sample Login Credentials

Sau khi chạy seed, bạn có thể đăng nhập với:

```
Email: alice@example.com
Password: password123

Hoặc:
- bob@example.com / password123
- charlie@example.com / password123
- diana@example.com / password123
- evan@example.com / password123
```

---

## 📊 Seed Data Includes

- ✅ 5 users với profile hoàn chỉnh
- ✅ 5 groups (4 public, 1 private)
- ✅ 10+ posts với media
- ✅ 20+ comments với nested replies
- ✅ Votes trên posts và comments
- ✅ Follows giữa users
- ✅ Saved posts
- ✅ Post views history
- ✅ Chat rooms với messages
- ✅ Notifications

---

## 🔗 API Endpoints Overview

### Authentication

- `POST /api/v1/development/auth/register` - Đăng ký
- `POST /api/v1/development/auth/login` - Đăng nhập
- `POST /api/v1/development/auth/refresh` - Refresh token
- `POST /api/v1/development/auth/logout` - Đăng xuất

### Users

- `GET /api/v1/development/users/profile/:username` - Xem profile
- `GET /api/v1/development/users/:username/posts` - Posts của user
- `GET /api/v1/development/users/:username/comments` - Comments của user
- `GET /api/v1/development/users/me/saved` - Bài viết đã lưu
- `GET /api/v1/development/users/me/history` - Lịch sử xem bài
- `GET /api/v1/development/users/me/upvoted` - Bài đã upvote
- `GET /api/v1/development/users/me/downvoted` - Bài đã downvote
- `PUT /api/v1/development/users/me/avatar` - Đổi avatar
- `PUT /api/v1/development/users/me/banner` - Đổi banner
- `PUT /api/v1/development/users/me/profile` - Cập nhật profile
- `POST /api/v1/development/users/me/email/request-change` - Yêu cầu đổi email
- `POST /api/v1/development/users/me/email/verify-change` - Xác nhận đổi email
- `PUT /api/v1/development/users/me/password` - Đổi mật khẩu
- `POST /api/v1/development/users/password/request-reset` - Quên mật khẩu
- `POST /api/v1/development/users/password/reset` - Reset mật khẩu
- `POST /api/v1/development/users/:username/follow` - Follow user
- `POST /api/v1/development/users/:username/unfollow` - Unfollow user

### Posts

- `GET /api/v1/development/posts/feed?sort=hot&timeRange=day` - Feed với sorting
- `GET /api/v1/development/posts/personalized/feed` - Feed cá nhân hóa
- `GET /api/v1/development/posts/:id` - Chi tiết bài viết
- `POST /api/v1/development/posts` - Tạo bài viết
- `PUT /api/v1/development/posts/:id` - Sửa bài viết
- `DELETE /api/v1/development/posts/:id` - Xóa bài viết
- `POST /api/v1/development/posts/:id/save` - Lưu/Bỏ lưu bài viết

### Comments

- `GET /api/v1/development/comments/post/:postId` - Comments của post
- `GET /api/v1/development/comments/:commentId/replies` - Replies của comment
- `GET /api/v1/development/comments/:id` - Chi tiết comment
- `POST /api/v1/development/comments` - Tạo comment
- `PUT /api/v1/development/comments/:id` - Sửa comment
- `DELETE /api/v1/development/comments/:id` - Xóa comment

### Groups

- `GET /api/v1/development/groups` - Danh sách groups
- `GET /api/v1/development/groups/:id` - Chi tiết group
- `GET /api/v1/development/groups/:id/posts?sort=top` - Posts trong group
- `GET /api/v1/development/groups/:id/members` - Members của group
- `GET /api/v1/development/groups/me/joined` - Groups đã join
- `POST /api/v1/development/groups` - Tạo group
- `PUT /api/v1/development/groups/:id` - Cập nhật group
- `POST /api/v1/development/groups/:id/join` - Join group
- `POST /api/v1/development/groups/:id/leave` - Leave group

### Votes

- `POST /api/v1/development/votes/posts/:postId` - Vote post
- `POST /api/v1/development/votes/comments/:commentId` - Vote comment
- `GET /api/v1/development/votes/posts/:postId/status` - Xem vote status
- `GET /api/v1/development/votes/comments/:commentId/status` - Xem vote status

### Notifications

- `GET /api/v1/development/notifications` - Danh sách thông báo
- `PUT /api/v1/development/notifications/:id/read` - Đánh dấu đã đọc
- `PUT /api/v1/development/notifications/read-all` - Đánh dấu tất cả đã đọc
- `DELETE /api/v1/development/notifications/:id` - Xóa thông báo

### Chat

- `POST /api/v1/development/chat/create` - Tạo chat room
- `GET /api/v1/development/chat/rooms` - Danh sách chat rooms
- `POST /api/v1/development/chat/messages` - Gửi tin nhắn
- `GET /api/v1/development/chat/rooms/:chatRoomId/messages` - Lịch sử chat

### Search (Tìm kiếm)

- `GET /api/v1/development/search?q=keyword&limit=10` - **Tìm tất cả** (posts, groups, users cùng lúc)
- `GET /api/v1/development/search/posts?q=keyword&page=1&limit=20` - Tìm chỉ posts
- `GET /api/v1/development/search/groups?q=keyword&page=1&limit=20` - Tìm chỉ groups
- `GET /api/v1/development/search/users?q=keyword&page=1&limit=20` - Tìm chỉ users

---

## 🎯 Ranking Algorithms Explained

### 🔥 Hot Score

Tính toán dựa trên:

- Upvotes - Downvotes
- Time decay (bài mới được ưu tiên)
- Comment boost
- Formula: `sign * log10(|score|) * timeFactor + commentBoost`

### 📈 Rising Score

Tính toán dựa trên:

- Velocity = (score + comments) / age in hours
- Chỉ áp dụng cho bài < 24 giờ
- Bài tăng nhanh nhất được ưu tiên

### 🏆 Top Score

- Simply sort by upvoteCount DESC
- Có thể filter theo timeRange

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e
```

---

## 📝 Notes

- Tất cả protected routes cần Bearer token trong header
- SMTP email cần enable "Less secure app access" hoặc dùng App Password
- Reputation tự động tăng/giảm khi nhận votes
- Post scores tự động update khi có votes/comments mới
- Chat system có thể mở rộng thành realtime với Socket.io

---

## 🤝 Support

Nếu có vấn đề, vui lòng tạo issue hoặc liên hệ.

**Happy Coding! 🚀**
