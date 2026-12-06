---
description: Quy tắc bắt buộc cho mọi phiên AI agent làm việc trong repo mixue-scheduler-frontend.
---

# Quy tắc dự án (mixue-scheduler-frontend)

Đọc kèm [CLAUDE.md](./CLAUDE.md) để nắm đầy đủ quy ước dự án. Dưới đây là các quy tắc bắt buộc phải tuân thủ trước khi viết hoặc sửa code.

## 1. Kiểm tra component & tiện ích có sẵn trước khi tạo mới

**Tuyệt đối không tự bịa component, icon, hook hay helper khi dự án đã có sẵn.** Trước khi viết mới, phải kiểm tra các thư mục dùng chung:

- **UI primitives (`src/components/ui/`)**: `Button`, `Card`, `Dialog`, `Sheet`, `Table`, `Input`, `NativeSelect`, `Select`, `Checkbox`, `Switch`, `Badge`, `Skeleton`, `Spinner`, `Alert`, `Pagination`, v.v.
  - **Không sửa trực tiếp** file trong `src/components/ui/**` (trừ khi bắt buộc); cần tùy biến thì bọc ngoài ở `src/components/` hoặc trong feature.
  - Thiếu primitive shadcn thì cài bằng `npx shadcn@latest add <name>`, không tự viết lại từ đầu.
- **Component dùng chung (`src/components/`)**:
  - `forms/` + `src/lib/form.ts`, `form-context.ts`: field components dùng chung cho TanStack Form.
  - `data-table/` + `src/hooks/use-data-table.ts`: bảng dữ liệu chuẩn kèm filter/pagination.
  - `layout/page-container.tsx`: khung trang chuẩn (title, description, header action, skeleton).
  - `modal/alert-modal.tsx`: hộp thoại xác nhận xóa/hành động nguy hiểm.
  - `route-error.tsx`, `not-found.tsx`, `error-boundary.tsx`: xử lý lỗi & 404 mặc định.
  - `file-uploader.tsx`, `form-card-skeleton.tsx`: upload file & skeleton form.
- **Icons (`src/components/icons.tsx`)**:
  - Chỉ dùng `Icons.<name>` từ `@/components/icons` (dựa trên `@tabler/icons-react`).
  - Thiếu icon thì import từ `@tabler/icons-react` và bổ sung vào `src/components/icons.tsx`; **không** tự vẽ SVG inline hay cài thư viện icon khác.
- **Hooks & Utils có sẵn**:
  - `src/hooks/`: `use-debounce.tsx`, `use-debounced-callback.ts`, `use-mobile.ts`, `use-data-table.ts`, `use-controllable-state.tsx`.
  - `src/lib/`: `cn()` (`utils.ts`), `apiFetch` / `apiFetchFile` (`api.server.ts`), `format.ts`, `roles.ts`, `search-params.ts`.
- **Toast**: dùng `toast` từ `sonner`.

## 2. Kiến trúc thư mục & ranh giới module

- **Domain feature (`src/features/<feature>/`)**: tham khảo `stores/` hoặc `users/` để tổ chức:
  - `api/` (`types.ts`, `service.ts`, `queries.ts`, `mutations.ts`)
  - `schemas/` (Zod schema), `components/`, `constants/`, `hooks/`, `utils/`
- **Không import chéo nội bộ** giữa các feature; nếu ≥ 2 feature dùng chung thì đưa lên `src/components/`, `src/hooks/` hoặc `src/lib/`.
- **Route (`src/routes/`)**: giữ file route mỏng (chỉ khai báo route, `loader`, search params rồi render component từ `src/features/`). **Không sửa tay** `src/routeTree.gen.ts`.

## 3. Data Fetching & Bảo mật

- Mọi request tới backend **bắt buộc** đi qua TanStack Start server function (`createServerFn`) + `authMiddleware` + `apiFetch` / `apiFetchFile` trong `src/lib/api.server.ts`.
- Component **không gọi `fetch` trực tiếp** tới backend; **không** lưu JWT ở `localStorage` hay lộ `API_URL` ra client (`VITE_`).
- Dùng `queryOptions` tập trung ở `queries.ts` và `mutationOptions` ở `mutations.ts` (nhớ `invalidateQueries` đúng key sau khi mutate).
- Mọi màn hình dữ liệu phải xử lý đủ 3 trạng thái: loading (`Skeleton`), empty, và error (kèm nút thử lại).

## 4. TypeScript, React & Styling

- **TypeScript `strict`**: **cấm `any`**; suy ra type từ Zod bằng `z.infer<typeof schema>`; dùng alias `@/`; dùng `import type` / `export type` khi chỉ import/export type; biến không dùng đặt tiền tố `_`.
- **React 19**: chỉ dùng function component + hooks; **không** dùng `useEffect` để derive state hoặc fetch API; **không** dùng `index` làm `key` cho danh sách động; **không** để lại `console.log`.
- **Styling**: chỉ dùng Tailwind utility + `cn()`; ưu tiên token màu theo theme (`bg-background`, `text-muted-foreground`, `text-destructive`, …) để hỗ trợ cả light/dark mode; tách component khi quá ~150 dòng hoặc nhiều trách nhiệm.
- **Package manager**: chỉ dùng **Yarn**, không dùng `npm` / `pnpm` / `bun`.

## 5. Kiểm tra trước khi kết thúc

- Chạy `yarn format` và `yarn typecheck` (kèm `yarn lint` / `yarn build` khi thay đổi route hoặc sửa nhiều file) và chỉ báo kết quả đã thực sự chạy.
