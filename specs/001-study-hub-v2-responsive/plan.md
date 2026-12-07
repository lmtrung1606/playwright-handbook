# Implementation Plan: AutoBase Study Hub v2 (`001-study-hub-v2-responsive`)

**Feature Spec**: [spec.md](./spec.md)
**Data Model**: [data-model.md](./data-model.md)
**Research**: [research.md](./research.md)
**Constitution**: [constitution.md](../../.specify/memory/constitution.md)

---

## 1. Technical Context

- **Runtime & Tooling**: Node.js v24+, `@playwright/test` v1.65.2, TypeScript 5.7+ (cho kiểm thử E2E & Sandbox).
- **Frontend Architecture**: Pure Vanilla HTML5 / CSS3 Custom Properties / ES6 JavaScript (0 bundler required, chạy tức thì ở cả chế độ `file://` offline lẫn HTTP Server `http://0.0.0.0:4174`).
- **Typography & Theme**: `Be Vietnam Pro` + `JetBrains Mono` với hệ thống giao diện `playwright.dev` (Light `#ffffff` / `#2ead33` & Dark `#1b1b1d` / `#45ba4b`).
- **Testing & Governance**:
  - `scripts/validate-docs-sync.js` (`npm run docs:validate`): Kiểm định tính nhất quán SSOT giữa tài liệu Markdown và dữ liệu Web.
  - `practice/00-platform/study-hub-v2.spec.ts`: Bộ Playwright E2E kiểm chứng toàn bộ tính năng mới + Responsive Mobile (`375x812`), Tablet (`768x1024`), Desktop (`1440x900`).

---

## 2. Constitution Check (Pre- & Post-Design Gate)

| Nguyên tắc trong Constitution | Cách đáp ứng trong Thiết kế | Trạng thái |
| :--- | :--- | :--- |
| **I. Docs as Single Source of Truth** | Cập nhật đồng bộ `STUDY_PROGRESS.md` + `concept-catalog.md` + `study-hub/data/` và khóa chặt bằng `npm run docs:validate`. | ✅ PASS |
| **II. Pedagogical Progression & Tiering** | Tái cấu trúc thứ tự 42 bài hợp lý, phân tầng `21 junior / 14 middle / 7 senior`, giữ nguyên thành tích `C01` Mastered. | ✅ PASS |
| **III. Mobile-First & Study-Anywhere** | Slide-over drawer + Bottom nav bar trên mobile, kiểm tra `scrollWidth <= innerWidth`, server `0.0.0.0:4174` + JSON Export/Import. | ✅ PASS |
| **IV. Active Recall Over Passive Reading** | 42/42 bài lý thuyết sâu + Flashcards SRS + 18 câu Quiz/Soi Bug + Cheat Sheet 1 trang + Ghi chú riêng. | ✅ PASS |
| **V. Automated Playwright Verification** | Viết và chạy pass bộ E2E test đa trình duyệt / đa khung nhìn cho chính Study Hub v2. | ✅ PASS |

---

## 3. Project Structure Changes

```text
d:\AutoBase\
├── .specify/
│   ├── feature.json
│   └── memory/constitution.md                    # Hiến pháp dự án SDD
├── specs/001-study-hub-v2-responsive/            # Bộ tài liệu đặc tả SSOT
│   ├── spec.md
│   ├── research.md
│   ├── data-model.md
│   ├── plan.md
│   ├── quickstart.md
│   ├── tasks.md
│   └── checklists/requirements.md
├── STUDY_PROGRESS.md                             # Lộ trình 42 bài tối ưu hóa kèm nhãn [Junior/Middle/Senior]
├── .agents/skills/autobase-concept-tutor/
│   ├── SKILL.md                                  # Cập nhật đường dẫn ghi dữ liệu modular
│   └── references/concept-catalog.md             # Đồng bộ 1:1 với thứ tự mới của 42 bài
├── scripts/
│   └── validate-docs-sync.js                     # Công cụ kiểm tra tự động Docs-as-SSOT
├── study-hub/
│   ├── index.html                                # Khung giao diện v2 (5 chế độ + Mobile Drawer + Bottom Nav)
│   ├── styles.css                                # Responsive CSS3 + Syntax Highlighting + Flashcard/Quiz UI
│   ├── app.js                                    # Logic lọc cấp độ, TOC, Highlighting, Flashcards, Quiz, Cheat Sheet, Backup
│   ├── serve.js                                  # Hỗ trợ mở qua LAN Wi-Fi trên điện thoại thật
│   └── data/
│       ├── curriculum-part1.js                   # Profile, Stages, Mistakes, Bài C01 -> C21 (100% deepTheory)
│       ├── curriculum-part2.js                   # Bài C22 -> C42 (100% deepTheory)
│       ├── practice-tools.js                     # Cheat Sheet phân nhóm + 18 câu Quiz & Spot-the-Bug
│       └── study-data.js                         # Trình gom dữ liệu chuẩn vào window.STUDY_HUB_DATA
└── practice/
    └── 00-platform/
        └── study-hub-v2.spec.ts                  # Kiểm thử tự động tính năng & Responsive cho Study Hub v2
```
