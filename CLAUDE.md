# Quy định dự án (Project Rules)

Tài liệu này quy định các rule bắt buộc khi phát triển dự án **mixue-scheduler-frontend**.
Mọi thành viên (và AI agent) cần tuân thủ trước khi tạo PR.

## 1. Tech stack

| Hạng mục      | Công nghệ                                              |
| ------------- | ------------------------------------------------------ |
| Framework     | TanStack Start + TanStack Router (file-based routing)  |
| UI            | React 19, Tailwind CSS v4, shadcn/ui (`base-nova`)     |
| Data fetching | TanStack Query                                         |
| Form          | TanStack Form + Zod                                    |
| Table         | TanStack Table (`src/components/data-table`)           |
| State         | Zustand (global, tối thiểu), `nuqs` (state trên URL)   |
| Icon          | `@tabler/icons-react`                                  |
| Toolchain     | Yarn, Vite, TypeScript (strict), oxlint, oxfmt          |

## 2. Cấu trúc thư mục

```
src/
├── routes/        # Chỉ định nghĩa route (mỏng), KHÔNG chứa logic nghiệp vụ
├── features/      # Code theo domain: <feature>/{api,components,schemas,constants,hooks,utils}
├── components/    # Component dùng chung
│   ├── ui/        # shadcn/ui primitives (sinh bởi CLI)
│   ├── forms/     # Field components dùng chung cho TanStack Form
│   ├── data-table/
│   └── layout/
├── hooks/         # Hook dùng chung (không gắn domain)
├── lib/           # Helper, util dùng chung
└── styles/        # globals.css, theme.css, themes/
```

Quy tắc:

- Code thuộc một domain → đặt trong `src/features/<feature>/`. Chỉ đưa lên `src/components`, `src/hooks`, `src/lib` khi **≥ 2 feature** dùng chung.
- Feature **không import chéo** nội bộ của feature khác; cần dùng chung thì nâng lên thư mục shared.
- File route trong `src/routes/` chỉ khai báo route, loader, search params, rồi render component từ `features/`.
- Cấu trúc một feature chuẩn (tham khảo `src/features/products`):
  - `api/` → `service.ts` (gọi API), `queries.ts` (queryOptions), `mutations.ts`, `types.ts`
  - `schemas/` → Zod schema
  - `components/`, `constants/`, `hooks/`, `utils/`
- **Không sửa tay** `src/routeTree.gen.ts` (file tự sinh).

## 3. Đặt tên

| Đối tượng              | Quy ước                                   | Ví dụ                       |
| ---------------------- | ----------------------------------------- | --------------------------- |
| File / thư mục         | `kebab-case`                              | `product-form.tsx`          |
| Component React        | `PascalCase`                              | `ProductListing`            |
| Hook                   | `camelCase`, bắt đầu bằng `use`           | `useDebounce`               |
| Biến / hàm             | `camelCase`                               | `getProducts`               |
| Hằng số                | `UPPER_SNAKE_CASE`                        | `MAX_FILE_SIZE`             |
| Type / Interface       | `PascalCase`                              | `ProductFormValues`         |
| Zod schema             | `camelCase` + hậu tố `Schema`             | `productSchema`             |
| Query key / options    | `<entity>Queries` / `<entity>Keys`        | `productQueries`            |

## 4. TypeScript

- Bật `strict`; **cấm `any`** (rule `no-explicit-any`). Dùng `unknown` + narrowing hoặc Zod parse.
- Suy ra type từ Zod: `z.infer<typeof schema>` thay vì khai báo lặp.
- Dùng path alias `@/` thay cho import tương đối dài (`../../..`).
- Biến/tham số không dùng: đặt tiền tố `_`.
- Không dùng API đã deprecated (CI chạy `lint:deprecated`). Thư mục `components/ui`, `components/data-table` được miễn.
- Export type bằng `import type` / `export type` khi chỉ dùng cho type.

## 5. React

- Chỉ dùng function component + hooks. Tuân thủ `rules-of-hooks` (error) và `exhaustive-deps` (warn → phải xử lý, không tắt tuỳ tiện).
- Không dùng `useEffect` để derive state hoặc fetch dữ liệu; dùng biến tính toán / TanStack Query.
- Tách component khi > ~150 dòng hoặc có nhiều trách nhiệm.
- Không dùng `index` làm `key` cho danh sách động.
- Không `console.log` (chỉ cho phép `console.warn` / `console.error`).
- Accessibility (jsx-a11y): `img` luôn có `alt`, không `autoFocus` trên DOM, đúng `aria-*`.

## 6. Data fetching & Form

- Mọi request đi qua tầng `api/service.ts`; component **không gọi `fetch` trực tiếp**.
- Dùng `queryOptions` tập trung trong `queries.ts`; mutation trong `mutations.ts` và phải `invalidateQueries` đúng key.
- Prefetch dữ liệu ở route loader khi có thể (tận dụng SSR + `react-router-ssr-query`).
- Form dùng TanStack Form + field components trong `src/components/forms/fields`; validate bằng Zod schema đặt ở `schemas/`.
- State filter/phân trang/sort của bảng đặt trên URL qua `nuqs` / search params (`src/lib/search-params.ts`), không dùng state cục bộ.
- Xử lý loading (skeleton), empty và error cho mọi màn hình dữ liệu (`error-boundary`, `route-error`).

### Kết nối Backend

- Chi tiết API: xem `fe-integration.md`. FE chạy ở `http://localhost:5173`, BE ở `http://localhost:3000/api` (hoặc VPS `http://221.121.0.76:3000/api`).
- Base URL cấu hình bằng biến `API_URL` (chỉ server, **không** dùng tiền tố `VITE_`).
- Mọi lời gọi BE đi qua `apiFetch` trong `src/lib/api.server.ts` (chạy trong server function); JWT lưu trong cookie session httpOnly, không lưu `localStorage`.
- Lỗi BE trả về `message` dạng `string | string[]`; `apiFetch` đã gộp thành một chuỗi và ném `ApiError`.

## 7. Styling

- Chỉ dùng Tailwind utility; **không** viết CSS inline/tuỳ biến nếu Tailwind làm được.
- Gộp class bằng `cn()` từ `@/lib/utils`; class điều kiện/variant dùng `cva`.
- Dùng token màu theo theme (`bg-background`, `text-muted-foreground`, …), **không hard-code** mã màu hex.
- Hỗ trợ cả light/dark mode và các theme trong `src/styles/themes/`.
- Thiết kế responsive (mobile-first); dùng `use-mobile` khi cần logic theo viewport.
- Thứ tự class Tailwind do `oxfmt` tự sắp xếp — không sắp tay.

## 8. UI components

- Ưu tiên component có sẵn trong `src/components/ui` trước khi tự viết.
- Thêm component shadcn bằng CLI (`npx shadcn@latest add <name>`), cấu hình tại `components.json`.
- **Không chỉnh sửa trực tiếp** `src/components/ui/**` trừ khi bắt buộc; nếu cần, bọc (wrap) ở `src/components` hoặc feature.
- Icon chỉ dùng từ `@tabler/icons-react` (hoặc `src/components/icons.tsx` cho icon tuỳ biến).
- Toast dùng `sonner`; hộp thoại xác nhận dùng `alert-modal`.

## 9. Code style (do `oxfmt` quản lý)

- Dấu nháy đơn (`'`), JSX cũng dùng nháy đơn; có dấu `;`.
- Thụt lề 2 spaces, `LF`, **không** trailing comma.
- `arrowParens: always`.
- Không tranh luận style trong review — chạy `yarn format` để tự động chuẩn hoá.

## 10. Bảo mật & môi trường

- **Không commit** secret, `.env*` (trừ `env.example.txt`). Thêm biến mới → cập nhật `env.example.txt` kèm mô tả.
- `SESSION_SECRET` bắt buộc ở production (`openssl rand -base64 32`).
- Biến phía client phải có tiền tố `VITE_`; tuyệt đối không đưa secret vào biến này. `API_URL` chỉ dùng phía server.
- Logic nhạy cảm (auth, session `iron-session`) chỉ chạy ở server function / API route.
- Validate mọi input từ người dùng và response ngoài bằng Zod. Không render HTML thô (`dangerouslySetInnerHTML`) với dữ liệu chưa sanitize.

## 11. Git workflow

- Nhánh: `main` là nhánh ổn định. Tạo nhánh theo mẫu `feat/<tên>`, `fix/<tên>`, `chore/<tên>`, `refactor/<tên>`.
- **Không push trực tiếp lên `main`**; mọi thay đổi qua Pull Request.
- Commit message & **tiêu đề PR** theo [Conventional Commits](https://www.conventionalcommits.org/) (CI `pr-title` sẽ kiểm tra):
  - `feat: thêm bộ lọc theo ngày`
  - `fix(auth): sửa lỗi hết hạn session`
  - `chore(deps): nâng cấp vite`
  - Các type: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Mỗi PR một mục đích, nhỏ gọn, dễ review; mô tả rõ thay đổi và cách kiểm thử (kèm ảnh/video nếu đổi UI).
- Không commit code chết, `console.log`, file tạm.
- Lockfile (`yarn.lock`) chỉ thay đổi khi thực sự thêm/sửa dependency.

## 12. Checklist trước khi tạo PR

```bash
yarn format        # chuẩn hoá code
yarn lint          # oxlint + kiểm tra API deprecated
yarn typecheck     # tsc --noEmit
yarn build         # build production
```

- [ ] Không còn lỗi lint / type, không thêm warning mới
- [ ] Đã xử lý loading / empty / error state
- [ ] Đã kiểm tra light + dark mode, mobile + desktop
- [ ] Không có secret hoặc `console.log`
- [ ] Tiêu đề PR đúng Conventional Commits

## 13. Dependencies

- Dùng **Yarn** làm package manager (`yarn add`, `yarn remove`); không dùng npm/bun/pnpm.
- Cân nhắc kỹ trước khi thêm thư viện mới: kiểm tra dung lượng, bảo trì, và xem thư viện hiện có đã đáp ứng chưa.
- Renovate tự động cập nhật phụ thuộc; review kỹ breaking change trước khi merge.
