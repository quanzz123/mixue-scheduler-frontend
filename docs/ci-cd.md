# Tài liệu CI/CD với GitHub

Tài liệu mô tả quy trình tích hợp liên tục (CI) và triển khai liên tục (CD) cho dự án **mixue-scheduler-frontend** trên GitHub.

---

## 1. Hiện trạng trong repo

- **Kiểm tra tiêu đề PR**: đã cấu hình sẵn tại [`.github/workflows/pr-title.yml`](../.github/workflows/pr-title.yml), bắt buộc tiêu đề Pull Request tuân theo chuẩn **Conventional Commits** (`feat:`, `fix:`, `chore:`, `refactor:`, ...).
- **Build & Runtime**: dự án dùng TanStack Start + Vite + Nitro (`vite.config.ts`), mặc định tự nhận diện môi trường deploy (Vercel, Node.js `.output/server/index.mjs`, v.v.).

---

## 2. CI — Kiểm tra tự động trên GitHub Actions

Mỗi khi mở PR hoặc push lên `main`, pipeline CI nên chạy đúng bộ lệnh kiểm tra của dự án trong `package.json`:

1. `yarn install --frozen-lockfile` — cài dependency khớp `yarn.lock`.
2. `yarn format:check` — kiểm tra format với `oxfmt`.
3. `yarn lint` — kiểm tra `oxlint` và API deprecated (`lint:deprecated`).
4. `yarn typecheck` — kiểm tra TypeScript (`tsc --noEmit`).
5. `yarn build` — build production (`vite build && tsc --noEmit`).

### Mẫu workflow `.github/workflows/ci.yml`

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: yarn

      - name: Install dependencies
        run: yarn install --frozen-lockfile

      - name: Check format
        run: yarn format:check

      - name: Lint
        run: yarn lint

      - name: Typecheck
        run: yarn typecheck

      - name: Build
        run: yarn build
```

---

## 3. CD — Triển khai (Deployment)

### Phương án A: GitHub + Vercel (khuyên dùng cho Frontend)

Kết nối trực tiếp repository GitHub với Vercel:

- **Preview Deployment**: tự động build và cấp URL preview cho mỗi Pull Request.
- **Production Deployment**: tự động deploy khi merge vào nhánh `main`.
- **Biến môi trường bắt buộc trên Vercel** (_Settings → Environment Variables_):
  - `SESSION_SECRET`: chuỗi ngẫu nhiên ≥ 32 ký tự (`openssl rand -base64 32`).
  - `API_URL`: URL gốc của backend API (ví dụ `https://api.domain.com/api`).

> Không đặt tiền tố `VITE_` cho 2 biến trên vì chúng chỉ chạy ở phía server.

### Phương án B: Deploy lên VPS qua GitHub Actions (Docker / SSH)

Nếu chạy trên VPS bằng Docker Compose, thêm các **Repository Secrets** trong _GitHub → Settings → Secrets and variables → Actions_:

- `VPS_HOST`: IP hoặc domain của VPS
- `VPS_USER`: user SSH (ví dụ `root` hoặc `deploy`)
- `VPS_SSH_KEY`: private key SSH

Mẫu workflow `.github/workflows/deploy.yml`:

```yaml
name: Deploy VPS

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1.2.0
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.VPS_SSH_KEY }}
          script: |
            cd /path/to/project
            git pull origin main
            docker compose up -d --build
            docker image prune -f
```

---

## 4. Quy ước nhánh & bảo mật

- **Nhánh**: không push trực tiếp lên `main`; tách nhánh `feat/<ten>`, `fix/<ten>`, `chore/<ten>`, `refactor/<ten>` và tạo PR.
- **Bảo mật**: tuyệt đối không commit `.env`, `.env.local` hay secret vào Git; chỉ giữ file mẫu `.env.example` / `env.example.txt`.
- **Branch Protection** (khuyên bật trên GitHub _Settings → Branches → main_): yêu cầu PR được duyệt và pass các check (`PR title`, `CI / verify`) trước khi merge.
