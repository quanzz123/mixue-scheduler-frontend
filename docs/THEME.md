# THEME.md — Color Theme cho CMS Quản lý Nhân viên & Lịch làm việc

> Tài liệu dành cho agent / developer. Đây là **nguồn sự thật duy nhất (single source of truth)** về màu sắc của frontend.
> Khi viết hoặc sửa UI, **chỉ dùng token trong tài liệu này**. Không hardcode mã hex trong component.

## 0. Tóm tắt nhanh

- Phong cách: tin cậy, dịu mắt, dễ đọc lâu (người dùng nhìn bảng và lịch cả ngày).
- Màu thương hiệu: **Indigo** (`primary`), màu nhấn: **Teal** (`accent`).
- Hỗ trợ 2 chế độ: **light** (mặc định) và **dark** qua `[data-theme="dark"]` trên `<html>`.
- Sidebar luôn tối ở cả hai chế độ.
- Màu rực nhất dành cho **chip ca làm việc** trên lịch. `primary` chỉ dùng tiết chế.

## 1. Quy tắc bắt buộc (Rules)

1. **MUST** dùng CSS variable (`var(--token)`) hoặc class map tương ứng. **MUST NOT** viết hex trực tiếp trong component.
2. **MUST** dùng cặp `--shift-*-soft` (nền) + `--shift-*-ink` (chữ) cho chip ca. **MUST NOT** đặt chữ trắng lên `--shift-morning` (vàng).
3. **MUST NOT** dùng màu làm tín hiệu duy nhất. Chip ca và badge trạng thái phải có nhãn chữ, hoặc icon đi kèm.
4. `primary` chỉ dùng cho: nút chính, link, mục đang chọn, focus ring. Không tô nền diện rộng bằng `primary`.
5. Xung đột lịch (trùng ca, thiếu người) dùng **viền `--danger`**, không tô kín ô.
6. Mọi thành phần mới phải hiển thị đúng ở cả light và dark. Kiểm tra cả hai trước khi hoàn tất.
7. Cần màu chưa có trong tài liệu: thêm token mới vào đây trước, rồi mới dùng trong code.

## 2. Màu nền tảng

| Token             | Light     | Dark      | Dùng cho                                   |
| ----------------- | --------- | --------- | ------------------------------------------ |
| `--bg`            | `#F8FAFC` | `#0B1020` | Nền trang                                  |
| `--surface`       | `#FFFFFF` | `#131A2E` | Card, bảng, modal, popover                 |
| `--surface-muted` | `#F1F5F9` | `#1A2340` | Header bảng, hover row, ô lịch ngoài tháng |
| `--border`        | `#E2E8F0` | `#263152` | Viền, đường kẻ, divider                    |
| `--text`          | `#0F172A` | `#E5E9F5` | Chữ chính                                  |
| `--text-muted`    | `#64748B` | `#94A3B8` | Chữ phụ, placeholder, label                |

## 3. Màu thương hiệu

| Token             | Light     | Dark      | Dùng cho                               |
| ----------------- | --------- | --------- | -------------------------------------- |
| `--primary`       | `#4F46E5` | `#818CF8` | Nút chính, link, focus ring            |
| `--primary-hover` | `#4338CA` | `#A5B4FC` | Hover/active của nút chính             |
| `--primary-soft`  | `#EEF2FF` | `#23284F` | Nền nhẹ cho mục chọn, badge, highlight |
| `--accent`        | `#0D9488` | `#2DD4BF` | Điểm nhấn phụ (biểu đồ, tag, CTA phụ)  |

Chữ trên nền `--primary` (nút chính): ở light dùng `#FFFFFF`, ở dark dùng `#0B1020`.

### Sidebar (cố định, không đổi theo theme)

| Token              | Giá trị   | Dùng cho                          |
| ------------------ | --------- | --------------------------------- |
| `--sidebar-bg`     | `#1E1B4B` | Nền sidebar                       |
| `--sidebar-text`   | `#C7D2FE` | Chữ/icon mục thường               |
| `--sidebar-active` | `#312E81` | Nền mục đang chọn (chữ `#FFFFFF`) |

## 4. Màu trạng thái (semantic)

| Token       | Light     | Dark      | Token nền nhẹ    | Light     | Dark      |
| ----------- | --------- | --------- | ---------------- | --------- | --------- |
| `--success` | `#16A34A` | `#4ADE80` | `--success-soft` | `#DCFCE7` | `#12301F` |
| `--warning` | `#D97706` | `#FBBF24` | `--warning-soft` | `#FEF3C7` | `#33260D` |
| `--danger`  | `#DC2626` | `#F87171` | `--danger-soft`  | `#FEE2E2` | `#3A1518` |
| `--info`    | `#0284C7` | `#38BDF8` | `--info-soft`    | `#E0F2FE` | `#0C2A3B` |

### Map trạng thái nhân viên

| Trạng thái   | Token                          | Nhãn gợi ý    |
| ------------ | ------------------------------ | ------------- |
| Đang làm     | `success`                      | Đang làm việc |
| Thử việc     | `info`                         | Thử việc      |
| Nghỉ phép    | `warning`                      | Nghỉ phép     |
| Đã nghỉ việc | `--text-muted` (xám `#94A3B8`) | Đã nghỉ việc  |

Badge trạng thái = nền `*-soft` + chữ `*` cùng tên + nhãn chữ.

## 5. Màu ca làm việc (lịch)

Bảng sắc độ đi từ vàng (sáng) → xanh dương (chiều) → tím (tối) → xám đậm (đêm), để người dùng đoán được ca trước khi đọc nhãn.

### Light

| Ca               | Key         | Màu chính | Nền chip (`soft`) | Chữ chip (`ink`) |
| ---------------- | ----------- | --------- | ----------------- | ---------------- |
| Ca sáng          | `morning`   | `#F59E0B` | `#FEF3C7`         | `#92400E`        |
| Ca chiều         | `afternoon` | `#0EA5E9` | `#E0F2FE`         | `#075985`        |
| Ca tối           | `evening`   | `#7C3AED` | `#EDE9FE`         | `#5B21B6`        |
| Ca đêm           | `night`     | `#334155` | `#E2E8F0`         | `#1E293B`        |
| Hành chính       | `office`    | `#10B981` | `#D1FAE5`         | `#065F46`        |
| Tăng ca (OT)     | `ot`        | `#EF4444` | `#FEE2E2`         | `#991B1B`        |
| Nghỉ phép        | `leave`     | `#EC4899` | `#FCE7F3`         | `#9D174D`        |
| Nghỉ không lương | `unpaid`    | `#94A3B8` | `#F1F5F9`         | `#475569`        |

### Dark (chỉ đổi `soft` và `ink`, màu chính giữ nguyên)

| Key         | `soft`    | `ink`     |
| ----------- | --------- | --------- |
| `morning`   | `#33260D` | `#FCD34D` |
| `afternoon` | `#0C2A3B` | `#7DD3FC` |
| `evening`   | `#2A1B4D` | `#C4B5FD` |
| `night`     | `#1E293B` | `#CBD5E1` |
| `office`    | `#0F2E26` | `#6EE7B7` |
| `ot`        | `#3A1518` | `#FCA5A5` |
| `leave`     | `#3B1530` | `#F9A8D4` |
| `unpaid`    | `#1A2340` | `#94A3B8` |

### Cách render chip ca

- Nền: `--shift-{key}-soft`
- Chữ: `--shift-{key}-ink`
- Viền trái 3px: `--shift-{key}` (màu chính)
- Luôn kèm nhãn chữ (vd: "Ca sáng 06:00–14:00"). Icon tùy chọn: ☀ sáng, 🌤 chiều, 🌆 tối, 🌙 đêm.

## 6. CSS variables (copy nguyên)

```css
:root {
  /* Foundation */
  --bg: #f8fafc;
  --surface: #ffffff;
  --surface-muted: #f1f5f9;
  --border: #e2e8f0;
  --text: #0f172a;
  --text-muted: #64748b;

  /* Brand */
  --primary: #4f46e5;
  --primary-hover: #4338ca;
  --primary-soft: #eef2ff;
  --on-primary: #ffffff;
  --accent: #0d9488;

  /* Sidebar (fixed) */
  --sidebar-bg: #1e1b4b;
  --sidebar-text: #c7d2fe;
  --sidebar-active: #312e81;

  /* Semantic */
  --success: #16a34a;
  --success-soft: #dcfce7;
  --warning: #d97706;
  --warning-soft: #fef3c7;
  --danger: #dc2626;
  --danger-soft: #fee2e2;
  --info: #0284c7;
  --info-soft: #e0f2fe;

  /* Shifts */
  --shift-morning: #f59e0b;
  --shift-morning-soft: #fef3c7;
  --shift-morning-ink: #92400e;
  --shift-afternoon: #0ea5e9;
  --shift-afternoon-soft: #e0f2fe;
  --shift-afternoon-ink: #075985;
  --shift-evening: #7c3aed;
  --shift-evening-soft: #ede9fe;
  --shift-evening-ink: #5b21b6;
  --shift-night: #334155;
  --shift-night-soft: #e2e8f0;
  --shift-night-ink: #1e293b;
  --shift-office: #10b981;
  --shift-office-soft: #d1fae5;
  --shift-office-ink: #065f46;
  --shift-ot: #ef4444;
  --shift-ot-soft: #fee2e2;
  --shift-ot-ink: #991b1b;
  --shift-leave: #ec4899;
  --shift-leave-soft: #fce7f3;
  --shift-leave-ink: #9d174d;
  --shift-unpaid: #94a3b8;
  --shift-unpaid-soft: #f1f5f9;
  --shift-unpaid-ink: #475569;
}

[data-theme='dark'] {
  --bg: #0b1020;
  --surface: #131a2e;
  --surface-muted: #1a2340;
  --border: #263152;
  --text: #e5e9f5;
  --text-muted: #94a3b8;

  --primary: #818cf8;
  --primary-hover: #a5b4fc;
  --primary-soft: #23284f;
  --on-primary: #0b1020;
  --accent: #2dd4bf;

  --success: #4ade80;
  --success-soft: #12301f;
  --warning: #fbbf24;
  --warning-soft: #33260d;
  --danger: #f87171;
  --danger-soft: #3a1518;
  --info: #38bdf8;
  --info-soft: #0c2a3b;

  --shift-morning-soft: #33260d;
  --shift-morning-ink: #fcd34d;
  --shift-afternoon-soft: #0c2a3b;
  --shift-afternoon-ink: #7dd3fc;
  --shift-evening-soft: #2a1b4d;
  --shift-evening-ink: #c4b5fd;
  --shift-night-soft: #1e293b;
  --shift-night-ink: #cbd5e1;
  --shift-office-soft: #0f2e26;
  --shift-office-ink: #6ee7b7;
  --shift-ot-soft: #3a1518;
  --shift-ot-ink: #fca5a5;
  --shift-leave-soft: #3b1530;
  --shift-leave-ink: #f9a8d4;
  --shift-unpaid-soft: #1a2340;
  --shift-unpaid-ink: #94a3b8;
}
```

## 7. Ánh xạ sang Tailwind (tùy chọn)

Nếu dự án dùng Tailwind, map token qua CSS variable để đổi theme không cần sửa class:

```js
// tailwind.config.js
module.exports = {
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: { DEFAULT: 'var(--surface)', muted: 'var(--surface-muted)' },
        border: 'var(--border)',
        text: { DEFAULT: 'var(--text)', muted: 'var(--text-muted)' },
        primary: {
          DEFAULT: 'var(--primary)',
          hover: 'var(--primary-hover)',
          soft: 'var(--primary-soft)',
          on: 'var(--on-primary)'
        },
        accent: 'var(--accent)',
        success: { DEFAULT: 'var(--success)', soft: 'var(--success-soft)' },
        warning: { DEFAULT: 'var(--warning)', soft: 'var(--warning-soft)' },
        danger: { DEFAULT: 'var(--danger)', soft: 'var(--danger-soft)' },
        info: { DEFAULT: 'var(--info)', soft: 'var(--info-soft)' },
        sidebar: {
          bg: 'var(--sidebar-bg)',
          text: 'var(--sidebar-text)',
          active: 'var(--sidebar-active)'
        },
        shift: {
          morning: {
            DEFAULT: 'var(--shift-morning)',
            soft: 'var(--shift-morning-soft)',
            ink: 'var(--shift-morning-ink)'
          },
          afternoon: {
            DEFAULT: 'var(--shift-afternoon)',
            soft: 'var(--shift-afternoon-soft)',
            ink: 'var(--shift-afternoon-ink)'
          },
          evening: {
            DEFAULT: 'var(--shift-evening)',
            soft: 'var(--shift-evening-soft)',
            ink: 'var(--shift-evening-ink)'
          },
          night: {
            DEFAULT: 'var(--shift-night)',
            soft: 'var(--shift-night-soft)',
            ink: 'var(--shift-night-ink)'
          },
          office: {
            DEFAULT: 'var(--shift-office)',
            soft: 'var(--shift-office-soft)',
            ink: 'var(--shift-office-ink)'
          },
          ot: {
            DEFAULT: 'var(--shift-ot)',
            soft: 'var(--shift-ot-soft)',
            ink: 'var(--shift-ot-ink)'
          },
          leave: {
            DEFAULT: 'var(--shift-leave)',
            soft: 'var(--shift-leave-soft)',
            ink: 'var(--shift-leave-ink)'
          },
          unpaid: {
            DEFAULT: 'var(--shift-unpaid)',
            soft: 'var(--shift-unpaid-soft)',
            ink: 'var(--shift-unpaid-ink)'
          }
        }
      }
    }
  }
};
```

## 8. Mẫu code tham khảo

### Chip ca (React + Tailwind)

```tsx
type ShiftKey =
  | 'morning'
  | 'afternoon'
  | 'evening'
  | 'night'
  | 'office'
  | 'ot'
  | 'leave'
  | 'unpaid';

const SHIFT_CLASS: Record<ShiftKey, string> = {
  morning: 'bg-shift-morning-soft text-shift-morning-ink border-l-shift-morning',
  afternoon: 'bg-shift-afternoon-soft text-shift-afternoon-ink border-l-shift-afternoon',
  evening: 'bg-shift-evening-soft text-shift-evening-ink border-l-shift-evening',
  night: 'bg-shift-night-soft text-shift-night-ink border-l-shift-night',
  office: 'bg-shift-office-soft text-shift-office-ink border-l-shift-office',
  ot: 'bg-shift-ot-soft text-shift-ot-ink border-l-shift-ot',
  leave: 'bg-shift-leave-soft text-shift-leave-ink border-l-shift-leave',
  unpaid: 'bg-shift-unpaid-soft text-shift-unpaid-ink border-l-shift-unpaid'
};

export function ShiftChip({ type, label }: { type: ShiftKey; label: string }) {
  return (
    <span
      className={`inline-flex items-center rounded border-l-[3px] px-2 py-0.5 text-xs font-medium ${SHIFT_CLASS[type]}`}
    >
      {label}
    </span>
  );
}
```

### Ô lịch có xung đột

```css
.calendar-cell {
  background: var(--surface);
  border: 1px solid var(--border);
}
.calendar-cell--other-month {
  background: var(--surface-muted);
  color: var(--text-muted);
}
.calendar-cell--conflict {
  border-color: var(--danger);
  box-shadow: inset 0 0 0 1px var(--danger);
}
```

### Bật dark mode

```js
document.documentElement.setAttribute('data-theme', 'dark'); // hoặc removeAttribute('data-theme')
```

## 9. Checklist trước khi hoàn tất

- [ ] Không còn mã hex hardcode trong component.
- [ ] Chip ca dùng đúng cặp `soft` + `ink`, có nhãn chữ.
- [ ] Badge trạng thái có nhãn chữ, không chỉ có màu.
- [ ] Giao diện đúng ở cả light và dark.
- [ ] `primary` chỉ xuất hiện ở nút chính, link, mục chọn, focus.
- [ ] Xung đột lịch hiển thị bằng viền `--danger`.
- [ ] Focus ring nhìn thấy rõ (gợi ý: `outline: 2px solid var(--primary); outline-offset: 2px`).
