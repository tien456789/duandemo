# Social Media API

Backend API cho mạng xã hội với tính năng đăng video, hình ảnh, trạng thái, theo dõi giống Reddit và Facebook.

## 🚀 Tính năng

### Authentication

- ✅ Đăng ký tài khoản
- ✅ Đăng nhập/Đăng xuất
- ✅ JWT Authentication
- ✅ Refresh Token
- ✅ Middleware bảo vệ routes

### Users

- ✅ Quản lý profile người dùng
- ✅ Follow/Unfollow người dùng
- ✅ Tìm kiếm người dùng
- ✅ Xem danh sách followers/following
- ✅ Xem bài viết của người dùng

### Posts

- ✅ Tạo, chỉnh sửa, xóa bài viết
- ✅ Upload media (hình ảnh, video, audio)
- ✅ Like/Unlike bài viết
- ✅ Comment và reply comment
- ✅ Tìm kiếm bài viết
- ✅ Pagination

### Upload System

- ✅ Upload single file (hình ảnh, video, audio)
- ✅ Upload multiple files
- ✅ File validation (type, size)
- ✅ File management (xem, xóa)
- ✅ Static file serving

### Comments

- ✅ Thêm comment cho bài viết
- ✅ Reply comment
- ✅ Like comment
- ✅ Xem danh sách comment

### Tags

- ✅ Hệ thống tag cho bài viết
- ✅ Tự động tạo tag mới

## 🛠 Công nghệ sử dụng

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **TypeScript** - Programming language
- **Prisma** - ORM
- **MySQL** - Database
- **JWT** - Authentication
- **Zod** - Data validation
- **Swagger** - API documentation
- **bcryptjs** - Password hashing

## 📁 Cấu trúc thư mục

```
src/
├── modules/
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.validation.ts
│   │   ├── auth.route.ts
│   │   └── index.ts
│   ├── users/
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   ├── users.validation.ts
│   │   ├── users.route.ts
│   │   └── index.ts
│   ├── posts/
│   │   ├── posts.controller.ts
│   │   ├── posts.service.ts
│   │   ├── posts.validation.ts
│   │   ├── posts.route.ts
│   │   └── index.ts
│   └── index.ts
├── middlewares/
│   └── auth.middleware.ts
├── config/
├── lib/
└── app.ts
```

## 🚀 Cài đặt và chạy

### 1. Clone repository

```bash
git clone <repository-url>
cd expressjs-typescript-prisma-boilerplate-main
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Cấu hình môi trường

```bash
cp env.example .env
```

Chỉnh sửa file `.env`:

```env
DATABASE_URL="mysql://username:password@localhost:3306/social_media_db"
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-super-secret-refresh-jwt-key"
PORT=3000
NODE_ENV=development
```

### 4. Tạo database và chạy migration

```bash
# Tạo database MySQL
mysql -u root -p
CREATE DATABASE social_media_db;

# Generate Prisma client
npm run prisma:generate

# Chạy migration
npm run prisma:migrate
```

### 5. Chạy ứng dụng

```bash
# Development
npm run dev

# Production
npm run build
npm start
```

## 📚 API Documentation

Sau khi chạy ứng dụng, truy cập Swagger UI tại:

```
http://localhost:3000/api-docs
```

## 🔐 Authentication

### Đăng ký

```http
POST /api/v1/development/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "username",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

### Đăng nhập

```http
POST /api/v1/development/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Sử dụng token

```http
GET /api/v1/development/users/profile
Authorization: Bearer <your-jwt-token>
```

## 📝 API Endpoints

### Authentication

- `POST /auth/register` - Đăng ký
- `POST /auth/login` - Đăng nhập
- `POST /auth/refresh` - Làm mới token
- `POST /auth/logout` - Đăng xuất

### Users

- `GET /users` - Lấy danh sách người dùng
- `GET /users/:id` - Lấy thông tin người dùng
- `GET /users/profile` - Lấy profile hiện tại
- `PUT /users/profile` - Cập nhật profile
- `POST /users/:id/follow` - Follow/Unfollow
- `GET /users/:id/followers` - Lấy danh sách followers
- `GET /users/:id/following` - Lấy danh sách following
- `GET /users/:id/posts` - Lấy bài viết của user

### Posts

- `GET /posts` - Lấy danh sách bài viết
- `GET /posts/:id` - Lấy chi tiết bài viết
- `POST /posts` - Tạo bài viết mới
- `PUT /posts/:id` - Cập nhật bài viết
- `DELETE /posts/:id` - Xóa bài viết
- `POST /posts/:id/like` - Like/Unlike bài viết
- `GET /posts/:id/comments` - Lấy comment của bài viết
- `POST /posts/:id/comments` - Thêm comment

### Upload

- `POST /upload/single` - Upload một file
- `POST /upload/multiple` - Upload nhiều files
- `GET /upload/:filename` - Lấy thông tin file
- `DELETE /upload/:filename` - Xóa file

## 🔧 Development

### Scripts có sẵn

```bash
npm run dev          # Chạy development server
npm run build        # Build production
npm run start        # Chạy production server
npm run lint         # Kiểm tra code style
npm run lint:fix     # Tự động fix code style
npm run test         # Chạy tests
npm run prisma:studio # Mở Prisma Studio
```

### Database

```bash
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Chạy migration
npm run prisma:seed      # Seed data
```

## 🧪 Testing

```bash
# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e
```

## 📦 Deployment

### Docker

```bash
# Build image
docker build -t social-media-api .

# Run container
docker run -p 3000:3000 social-media-api
```

### Environment Variables

Đảm bảo set các biến môi trường sau trong production:

- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_REFRESH_SECRET`
- `NODE_ENV=production`

## 🤝 Contributing

1. Fork repository
2. Tạo feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Tạo Pull Request

## 📄 License

MIT License - xem file [LICENSE](LICENSE) để biết thêm chi tiết.

## 🆘 Support

Nếu có vấn đề, vui lòng tạo issue hoặc liên hệ:

- Email: support@example.com
- GitHub Issues: [Repository Issues](https://github.com/your-repo/issues)
