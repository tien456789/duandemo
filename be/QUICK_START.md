# 🚀 Hướng dẫn nhanh - Social Media API

## ⚡ Bắt đầu trong 5 phút

### 1. Cài đặt dependencies

```bash
npm install
```

### 2. Tạo file .env

```bash
cp env.example .env
```

**Chỉnh sửa file .env:**

- Thay đổi `DATABASE_URL` với thông tin MySQL của bạn
- Thay đổi `JWT_SECRET` và `JWT_REFRESH_SECRET`

### 3. Tạo database MySQL

```sql
CREATE DATABASE social_media_db;
```

### 4. Chạy migration

```bash
npm run prisma:generate
npm run prisma:migrate
```

### 5. Seed data (tùy chọn)

```bash
npm run prisma:seed
```

### 6. Chạy ứng dụng

```bash
npm run dev
```

## 🌐 Truy cập API

- **API Base URL:** `http://localhost:3000/api/v1/development`
- **Swagger UI:** `http://localhost:3000/api-docs`
- **Health Check:** `http://localhost:3000/api/v1/development/health`

## 🔐 Test đầu tiên

### Đăng ký user mới:

```bash
curl -X POST http://localhost:3000/api/v1/development/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "password123",
    "firstName": "Test",
    "lastName": "User"
  }'
```

### Đăng nhập:

```bash
curl -X POST http://localhost:3000/api/v1/development/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## 📱 Test với file HTTP

Sử dụng các file test có sẵn:

- `test-api.http` - Test các API cơ bản
- `test-upload.http` - Test upload file

## 🆘 Gặp vấn đề?

1. Kiểm tra MySQL đang chạy
2. Kiểm tra file .env có đúng thông tin database
3. Chạy `npm run prisma:generate` trước khi migrate
4. Xem logs trong terminal để debug
