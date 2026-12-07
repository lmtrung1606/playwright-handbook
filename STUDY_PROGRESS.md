# Lộ Trình & Sổ Theo Dõi Tiến Độ Học Định Nghĩa Automation Testing (AutoBase SSOT)

> **Nguồn Chân Lý Duy Nhất (Single Source of Truth — SDD Governance):**
> File này là sổ theo dõi gốc đồng bộ 1:1 với trang Web `study-hub/` (kiểm định tự động bằng `npm run docs:validate`).
>
> **Quy ước trạng thái (`[ ]` → `[x]`):**
> - `[ ]` **Chưa học** · `[~]` **Đã nắm lý thuyết** · `[c]` **Đã code pass** · `[x]` **Đã làm chủ (Mastered)**
>
> **Phân tầng mục tiêu phỏng vấn (`21 Junior · 14 Middle · 7 Senior`):**
> - `[Junior]` (**21 bài Trọng tâm Bắt buộc**): Nắm chắc 21 bài này là tự tin ứng tuyển vị trí Junior QA Automation!
> - `[Middle]` (**14 bài Mở rộng Thực chiến**): Thiết kế framework bền vững, mocking, song song hóa, visual & a11y.
> - `[Senior]` (**7 bài Kiến trúc & Quản trị**): ESLint rule guard, CI enterprise, quản trị AI tests & xử lý tình huống C-P-I-A-R.

**Tổng tiến độ hiện tại:** `1 / 42` định nghĩa đạt `[x]` Mastered *(Nhóm Junior Core: `1 / 21`)*

---

## Chặng 1: Tư Duy & Kiến Trúc Cốt Lõi Playwright (6 bài — 100% Junior Core)
*Mục tiêu: Hiểu tận gốc kiến trúc Playwright, TypeScript/async thiết yếu và lý do Playwright không cần `sleep`.*

- [x] [Junior] **C01 — Manual vs Automation & Cấu trúc 3 phần của Test** (`One test = One behavior`, `AAA Pattern`, `Automation ROI`, `Strict Mode`)
- [~] [Junior] **C02 — Kiến trúc Browser · BrowserContext · Page & Test Isolation** (Cô lập `cookies`/`localStorage`, multi-user với `browser.newContext()`, WebSocket/CDP vs WebDriver)
- [ ] [Junior] **C03 — TypeScript thiết yếu, async/await & JS Event Loop cho QA** (`Promise`, `async/await`, `for...of` vs `forEach`, `interface/type`, `Microtask` vs `Timer`)
- [ ] [Junior] **C04 — Cơ chế Auto-waiting & 6 bước Actionability Checks** (`Attached`, `Visible`, `Stable`, `Receives Events` / `inert` 1.65, `Enabled`, `Editable`; cấm `waitForTimeout`)
- [ ] [Junior] **C05 — Tổ chức Test & Các Modifiers dễ nhầm (step, only, skip, fixme, slow)** (`test.describe`, `test.step`, `test.only` + `forbidOnly`, phân biệt `skip` vs `fixme`)
- [ ] [Junior] **C06 — Timeouts & Quy trình Debug chuẩn với Trace Viewer** (Test timeout 30s vs Expect timeout 5s, `--ui`, HTML Report → `npx playwright show-trace`, `on-first-retry`)

---

## Chặng 2: Làm Chủ Locator, Assertions & Tương Tác UI (7 bài — 6 Junior, 1 Middle)
*Mục tiêu: Tìm phần tử bền vững, kiểm chứng kết quả không flaky, rồi mới nâng lên lọc bảng phức tạp & iframe/events.*

- [ ] [Junior] **C07 — Thang ưu tiên Locator ("Locator Ladder") & Quy tắc Strict Mode** (`getByRole` > `getByLabel`/`getByPlaceholder` > `getByText` > `getByTestId` > CSS/XPath)
- [ ] [Junior] **C08 — Web-First Assertions vs Non-Retrying Checks** (`await expect(loc).toBeVisible()` có auto-retry 5s vs `await loc.isVisible()` chụp tức thì 0ms gây flaky)
- [ ] [Junior] **C09 — Filtering, Chaining & Scoping nâng cao** (`locator.filter({ has, hasText })`, `.and()`, `.or()`, `locator.within()` 1.64, `locator.visible()` 1.63)
- [ ] [Junior] **C10 — Các thao tác Input & Bẫy Hydration / networkidle** (`fill()` vs `pressSequentially()`, `check()`, `selectOption()`, bẫy SSR Hydration & cấm `networkidle`)
- [ ] [Junior] **C11 — Multi-Tab / Popup, Dialogs & Upload / Download File** (`context.waitForEvent('page')`, `page.once('dialog')`, `setInputFiles()`, `waitForEvent('download')`)
- [ ] [Junior] **C12 — Xử lý iframe (frameLocator) & Open Shadow DOM** (`page.frameLocator()`, nested frames, hidden iframe 1.64, CSS tự xuyên Open Shadow DOM)
- [ ] [Middle] **C13 — Bản chất Locator (Lazy) vs ElementHandle (page.$)** (Cơ chế truy vấn lại DOM chống lỗi Stale Element khi React/Next.js re-render)

---

## Chặng 3: Thiết Kế Framework, POM, Fixtures & Auth (6 bài — 3 Junior, 2 Middle, 1 Senior)
*Mục tiêu: Tổ chức mã nguồn sạch theo POM, dùng Custom Fixtures và tái sử dụng đăng nhập `storageState`.*

- [ ] [Junior] **C14 — Page Object Model (POM) chuẩn & Những cái bẫy cần tránh** (Tách Locators/Actions với Business Assertions trong spec, lỗi TS `useDefineForClassFields` 1.65)
- [ ] [Junior] **C15 — Custom Fixtures (test.extend) vs beforeEach / beforeAll** (Cơ chế `await use()`, Dependency Injection, Teardown tự động ngay cả khi test fail)
- [ ] [Junior] **C16 — Quản lý Xác thực với storageState & Đa phân quyền (RBAC)** (`setup` project, `dependencies: ['setup']`, `.auth/*.json`, API login, bảo mật `.gitignore`)
- [ ] [Middle] **C17 — 4 Chiến lược Seed Data & LIFO Teardown** (UI vs `page.addInitScript` vs API seed vs Setup project; dọn dữ liệu ngược thứ tự LIFO)
- [ ] [Middle] **C18 — Kiến trúc 3 tầng Fixture (testData -> api -> authedPage)** (Sinh dữ liệu độc lập mỗi worker, `request.newContext()` + bắt buộc `await ctx.dispose()`)
- [ ] [Senior] **C19 — Cấu trúc Enterprise Framework, Tagging & ESLint Rule Guard** (Phân tầng kiến trúc lớn, `@smoke`/`@p0`, dùng ESLint local rules chặn cứng code ẩu khi commit)

---

## Chặng 4: API Testing, Network Interception & Mocking (5 bài — 2 Junior, 2 Middle, 1 Senior)
*Mục tiêu: Nắm chắc HTTP Status Codes, kiểm thử REST API kết hợp bắt gói tin ngầm và giả lập lỗi mạng.*

- [ ] [Junior] **C20 — Bản chất HTTP Status Codes trong API Testing** (`200/201` vs `400` vs `401` vs `403` vs `404` vs `500`; cấm tuyệt đối kiểu assert lỏng `"401 hoặc 403"`)
- [ ] [Junior] **C21 — Thiết kế API Test chuyên sâu với APIRequestContext** (`GET/POST/PUT/PATCH/DELETE`, Idempotency, Schema validation, bẫy HTTP `200 OK` nhưng sai logic body)
- [ ] [Middle] **C22 — Chờ & Bắt gói tin mạng (waitForRequest / waitForResponse)** (Đăng ký listener **trước** cú click, kiểm tra payload gửi đi và bắt lỗi gọi trùng API)
- [ ] [Middle] **C23 — Network Mocking & Stubbing với page.route() & HAR** (`route.fulfill()`, `abort()`, `continue()`, `routeFromHAR()`; ranh giới sống còn khi nào CẤM mock)
- [ ] [Senior] **C24 — Browser API Mocking, page.clock, Service Workers & CDP** (`addInitScript`, tua thời gian `page.clock`, `serviceWorkers: 'block'`, `connectOverCDP` WebView2)

---

## Chặng 5: Triệt Tiêu Flaky, Song Song Hóa, Visual & a11y (5 bài — 1 Junior, 4 Middle)
*Mục tiêu: Bắt bệnh test chập chờn tận gốc và tối ưu tốc độ chạy trên quy mô lớn.*

- [ ] [Junior] **C25 — Chẩn đoán & Triệt tiêu Flaky Tests (Retries & 5 Root Causes)** (Dùng `retries` để phát hiện chứ không giấu lỗi; quy trình xử lý 5 thủ phạm gây chập chờn)
- [ ] [Middle] **C26 — Parallel Execution, Workers, Sharding & Locks** (`fullyParallel: true`, `workers` đa nhân vs `--shard=1/4` đa máy chủ + `blob` `merge-reports`, `lock`)
- [ ] [Middle] **C27 — Kiểm tra tính độc lập thứ tự chạy với --shuffle & seed** (`npx playwright test --shuffle` lật tẩy bài test ăn ké dữ liệu và tái hiện bằng `--shuffle <seed>`)
- [ ] [Middle] **C28 — Visual Regression vs Aria Snapshot Testing** (`toHaveScreenshot()` với `mask` vs `toMatchAriaSnapshot()` bền vững không lệch font giữa Windows/Linux)
- [ ] [Middle] **C29 — Device Emulation & Accessibility Testing (a11y)** (`devices`, `locale`, `timezoneId`, `colorScheme`, kiểm thử chuẩn trợ năng WCAG với `@axe-core/playwright`)

---

## Chặng 6: Git Workflow & Tích Hợp CI/CD Thực Chiến (4 bài — 2 Junior, 1 Middle, 1 Senior)
*Mục tiêu: Làm việc nhóm chuẩn trên Git và vận hành pipeline tự động hóa bền bỉ trên GitHub Actions / GitLab CI.*

- [ ] [Junior] **C30 — Git Workflow cho QA & Chiến lược tách PR Smoke vs Nightly Regression** (Nhánh feature, PR review, xử lý conflict, tách cổng `@smoke` <5 phút và Regression ban đêm)
- [ ] [Junior] **C31 — Bảo toàn Artifacts (if: always) & Quy trình 5 bước cứu CI đỏ** (`if: always()` / `when: always` giữ lại `trace.zip`, tái hiện `CI=true` ở local, phân loại lỗi Test/Env/App)
- [ ] [Middle] **C32 — Đa môi trường (BASE_URL), Docker Pinning & Quản lý CI Secrets** (Đồng bộ tag `mcr.microsoft.com/playwright`, `npm ci`, chống lộ token trên log/trace, Prod read-only)
- [ ] [Senior] **C33 — GitLab CI nâng cao trong Enterprise (rules, needs, resource_group)** (`workflow:rules`, cấp phát slot tài khoản UAT bằng `resource_group` chống đụng độ dữ liệu song song)

---

## Chặng 7: AI Agent, Cập Nhật Mới & Thực Chiến Phỏng Vấn (9 bài — 1 Junior, 4 Middle, 4 Senior)
*Mục tiêu: Tự tin trước các câu hỏi so sánh công cụ, xu hướng AI/MCP và tổng duyệt phỏng vấn thực chiến.*

- [ ] [Middle] **C34 — Bộ ba AI: Playwright MCP vs Playwright CLI vs WebMCP** (AI khám phá & sinh nháp test vs `Playwright Test` chạy tất định không tốn token trên CI)
- [ ] [Middle] **C35 — Accessibility Snapshot (ref) vs Vision Mode & Guardrails** (Cấm lưu cứng mã tạm thời `ref=e12` vào code, dựng hàng rào `SKILL.md` + ESLint kiểm soát code AI)
- [ ] [Middle] **C36 — Điểm nhấn phiên bản mới (Playwright 1.63 -> 1.65)** (`inert` auto-wait, Node 22+, `--pass-with-no-tests`, `failures` reporter, `locator.within()`, hidden iframe)
- [ ] [Junior] **C37 — So sánh Kiến trúc Playwright vs Selenium vs Cypress** (Phân tích khách quan kiến trúc Out-of-process WebSocket vs WebDriver HTTP vs In-browser loop)
- [ ] [Senior] **C38 — Tình huống Senior #1: Test Suite chậm & Hiệu quả bắt bug thấp** (Khung 5 bước C-P-I-A-R tối ưu 700 test chạy 60 phút và nâng chất lượng assertion)
- [ ] [Senior] **C39 — Tình huống Senior #2: Flaky trên CI & Lỗi môi trường 503** (Điều tra chênh lệch tài nguyên Docker, hydration race và đối chiếu mã `__trace_id` với Backend)
- [ ] [Senior] **C40 — Tình huống Senior #3: Quản trị AI Tests & Release Sign-off** (Cơ chế cách ly Quarantine test chập chờn và xây dựng bộ chỉ số Go/No-Go thuyết phục PM)
- [ ] [Middle] **C41 — Thi thử Tổng hợp Vòng Kỹ Thuật (Live Coding 20 phút)** (Bài thực hành tổng hợp POM + Custom Fixture + API Seed + UI Verify trên ứng dụng Sandbox)
- [ ] [Senior] **C42 — Thi thử Phỏng vấn Tổng duyệt (Mock Interview Full Loop)** (Phiên phỏng vấn mô phỏng 10 câu liên hoàn từ Junior đến Senior kèm bảng chấm điểm sẵn sàng)
