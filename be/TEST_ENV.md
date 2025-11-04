# Kiểm tra cấu hình ENV

## Vấn đề URL sai

Nếu bạn thấy URL dạng `http://localhost:3000:5000`, nghĩa là:

- `APP_BASE_URL` trong `.env` đang có port (SAI)
- Hoặc `PORT` không đúng

## Cách sửa:

1. **Mở file `.env`** (tạo mới nếu chưa có)

2. **Đảm bảo có các dòng này:**

```env
PORT=3000
APP_BASE_URL="http://localhost"
```

**CHÚ Ý:**

- `APP_BASE_URL` chỉ có `http://localhost` - KHÔNG CÓ PORT
- Port được thêm tự động bởi code

3. **Restart server:**

```bash
npm run dev
```

4. **URL đúng sẽ là:**

- Server: `http://localhost:3000`
- API: `http://localhost:3000/api/v1/development`
- Swagger: `http://localhost:3000/api-docs`

## Test nhanh:

```bash
# Trong PowerShell
cd be

# Tạo .env từ example
Copy-Item env.example .env -Force

# Chạy server
npm run dev
```

Sau đó truy cập: http://localhost:3000
