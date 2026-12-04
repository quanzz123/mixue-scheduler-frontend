# Hướng dẫn Frontend kết nối & gọi API Backend

Tài liệu dành cho Frontend khi tích hợp với **Mixue Scheduler API**.

---

## 1. Base URL & Môi trường

| Môi trường | Base URL | Swagger UI (nếu bật) |
| :--- | :--- | :--- |
| **Local Dev** | `http://localhost:3000/api` | `http://localhost:3000/docs` |
| **VPS (Test/Staging)** | `http://221.121.0.76:3000/api` | `http://221.121.0.76:3000/docs` *(khi `NODE_ENV=staging`)* |

### Cấu hình biến môi trường bên FE
```env
# Vite / React
VITE_API_URL=http://localhost:3000/api

# hoặc trỏ thẳng tới VPS để test:
# VITE_API_URL=http://221.121.0.76:3000/api
```

> [!IMPORTANT]
> - **CORS:** Nếu BE cấu hình `CORS_ORIGINS` trên VPS, nhớ thêm đúng origin của FE (ví dụ `http://localhost:5173`).
> - **Mixed Content:** Nếu FE chạy qua `https://...` (như Vercel/Netlify) mà gọi API `http://221.121.0.76:3000`, trình duyệt sẽ chặn. Khi phát triển local hãy chạy FE ở `http://localhost:...`, còn khi deploy thật BE cần chạy HTTPS qua Nginx/Caddy.

---

## 2. Cấu trúc Response & Xử lý lỗi

### Thành công (mọi API trả về `200` / `201`)
```json
{
  "success": true,
  "data": { ... }
}
```

### Danh sách có phân trang (`GET /api/users`, ...)
```json
{
  "success": true,
  "data": {
    "items": [ ... ],
    "meta": {
      "total": 42,
      "limit": 20,
      "offset": 0
    }
  }
}
```

### Lỗi (`400`, `401`, `403`, `404`, `409`, `500`)
```json
{
  "success": false,
  "statusCode": 401,
  "message": "Sai số điện thoại hoặc mật khẩu",
  "timestamp": "2026-12-04T08:00:00.000Z",
  "path": "/api/auth/login"
}
```
> [!NOTE]
> Với lỗi validate dữ liệu (`400 Bad Request`), `message` có thể là **mảng chuỗi** (`string[]`), nên bên FE cần xử lý cả hai dạng:
> `Array.isArray(err.message) ? err.message.join(', ') : err.message`.

---

## 3. Cơ chế xác thực (JWT Bearer Token)

1. Gọi `POST /api/auth/login` với `{ "phone": "...", "password": "..." }`.
2. Lấy `data.accessToken` lưu vào `localStorage` (hoặc memory/store).
3. Với mọi request cần đăng nhập, gửi kèm header:
   ```http
   Authorization: Bearer <accessToken>
   ```
4. Nếu API trả về `401 Unauthorized` (token hết hạn hoặc tài khoản bị khóa), FE cần xóa token và chuyển người dùng về trang đăng nhập.

---

## 4. Danh sách API hiện có

### Healthcheck
| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Kiểm tra trạng thái server & DB |

### Auth
| Method | Endpoint | Quyền | Body / Ghi chú |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Public | `{ phone, password }` (`password` ≥ 8 ký tự) |
| `GET` | `/auth/me` | Đã đăng nhập | Trả về thông tin user hiện tại |

### Users
| Method | Endpoint | Quyền (`Role`) | Ghi chú |
| :--- | :--- | :--- | :--- |
| `POST` | `/users` | `ADMIN` | `{ fullName, phone, password, role?, maxHoursPerWeek?, isActive? }` |
| `GET` | `/users` | `ADMIN`, `SHIFT_LEADER` | Query: `search`, `storeId`, `role`, `isActive`, `limit`, `offset` |
| `GET` | `/users/:id` | `ADMIN`, `SHIFT_LEADER`, `PART_TIME` | Xem chi tiết 1 nhân viên theo UUID |
| `PATCH` | `/users/:id` | `ADMIN` | Cập nhật thông tin (không truyền `password`) |
| `PATCH` | `/users/:id/reset-password` | `ADMIN` | `{ newPassword }` (≥ 8 ký tự) |
| `PATCH` | `/users/:id/activate` | `ADMIN` | Kích hoạt lại tài khoản |
| `PATCH` | `/users/:id/deactivate` | `ADMIN` | Khóa tài khoản (không thể tự khóa chính mình) |
| `DELETE` | `/users/:id` | `ADMIN` | Xóa nhân viên |

> [!TIP]
> Backend bật `forbidNonWhitelisted: true`, nên FE **không gửi thừa các field không có trong DTO** (ví dụ không gửi `id`, `createdAt`, `password` vào `PATCH /users/:id`), nếu gửi thừa server sẽ trả về `400 Bad Request`.

---

## 5. Code mẫu kết nối bên FE (Axios)

```ts
// src/lib/api-client.ts
import axios from 'axios';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Tự động gắn Bearer token vào mọi request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Bóc sẵn `data` hoặc xử lý 401 tập trung
apiClient.interceptors.response.use(
  (response) => response.data, // trả về { success: true, data: ... }
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      localStorage.removeItem('accessToken');
      // window.location.href = '/login';
    }
    return Promise.reject(error.response?.data ?? error);
  },
);
```

### Ví dụ gọi Login & Lấy danh sách nhân viên

```ts
// 1. Đăng nhập
const loginRes = await apiClient.post('/auth/login', {
  phone: '0900000001',
  password: 'YourPassword',
});
localStorage.setItem('accessToken', loginRes.data.accessToken);

// 2. Lấy danh sách nhân viên (lọc theo tên/SĐT không dấu + phân trang)
const usersRes = await apiClient.get('/users', {
  params: {
    search: 'nhan vien',
    isActive: true,
    limit: 20,
    offset: 0,
  },
});
// usersRes.data.items -> danh sách nhân viên
// usersRes.data.meta  -> { total, limit, offset }
```
