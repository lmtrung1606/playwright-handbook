# Tiêu Chí Chấm Điểm Phỏng Vấn & Review Code (Grading Rubric)

## 1. Thang Chấm Câu Trả Lời Hỏi Xoáy (Bước 4 — Thang 10 điểm)

- **9–10 điểm (Xuất sắc / Senior-ready):**
  - Nêu trúng **bản chất kỹ thuật** (cơ chế ngầm bên dưới chứ không chỉ mô tả bề mặt).
  - Dùng chính xác **Playwright / QA English keywords**.
  - Tự động nêu được **khi nào dùng / khi nào không dùng (trade-offs / anti-patterns)** hoặc ví dụ thực tế.
- **7–8 điểm (Khá / Đạt yêu cầu Junior–Middle):**
  - Hiểu đúng định nghĩa và cách dùng, nhưng thiếu cơ chế bên dưới hoặc thiếu 1–2 keyword chuyên ngành quan trọng.
- **5–6 điểm (Cần củng cố):**
  - Hiểu mơ hồ theo cảm tính hoặc nhầm lẫn một phần với khái niệm gần giống (vd: nhầm `BrowserContext` với `Browser`, nhầm `401` với `403`).
- **Dưới 5 điểm:**
  - Trả lời sai bản chất → Cần giảng lại ngắn gọn bằng ví dụ trực quan trước khi qua Bước 5.

### Khung 5 Bước Cho Câu Hỏi Tình Huống Cấp Độ Senior (Chặng 7: C38–C40)
Khi chấm các câu hỏi tình huống (Scenario-based), kiểm tra xem học viên có đủ 5 ý theo cấu trúc **C-P-I-A-R** của AutoBase không:
1. **Context:** Quy mô dự án, số lượng test, môi trường CI đang chạy.
2. **Problem:** Triệu chứng cụ thể & tác động tới team/release (tỷ lệ flaky, thời gian chờ MR, lọt bug).
3. **Investigation:** Cách thu thập bằng chứng (Trace Viewer, CI artifacts, logs, `--shuffle`, phân loại Test/Env/App).
4. **Action:** Giải pháp kỹ thuật triệt để (không dùng giải pháp chắp vá như tăng `retries` hay thêm `waitForTimeout`).
5. **Result:** Con số đo lường kết quả đạt được + cơ chế phòng ngừa tái phát (ESLint rule, CI gate).

---

## 2. Bộ Quy Tắc Vàng Khi Chấm Code Thực Hành (Bước 5 — Golden Rules)

Một bài tập `.spec.ts` chỉ được đánh dấu `[x]` **Mastered** khi **CẢ TEST CHẠY PASS LẪN TUÂN THỦ 6 QUY TẮC SAU**:

1. **Không Hard Wait:** Tuyệt đối không có `page.waitForTimeout(...)` hay `new Promise(r => setTimeout(...))`.
2. **Chuẩn Locator Ladder:** Ưu tiên `getByRole`, `getByLabel`, `getByPlaceholder`, `getByText`, `getByTestId`. Không dùng CSS/XPath giòn (`div > button:nth-child(2)`) khi phần tử đã có accessible role/label rõ ràng.
3. **Web-First Assertions:** Luôn `await expect(locator).toBeVisible()` / `toHaveText()` / `toHaveCount()`... Không dùng `expect(await locator.isVisible()).toBe(true)`.
4. **Đầy đủ `await`:** Không bỏ sót `await` trước bất kỳ Promise nào của Playwright (`click`, `fill`, `goto`, `expect`, `route.fulfill`...).
5. **Exact API Assertions & Listener Ordering:**
   - Khi test API: assert chính xác mã HTTP status (`toBe(401)`, không lách luật `toBeGreaterThanOrEqual(400)`) kèm kiểm tra nội dung JSON body.
   - Khi bắt sự kiện (`waitForResponse`, `waitForEvent('popup' | 'download')`, `page.once('dialog')`): luôn đăng ký listener **trước** thao tác click kích hoạt.
6. **Cô lập & Dọn dẹp tài nguyên (Isolation & Teardown):**
   - Một bài test kiểm chứng đúng một hành vi rõ ràng (`One test = One behavior`).
   - Nếu tự tạo `browser.newContext()` hoặc `playwright.request.newContext()`, bắt buộc phải `.close()` hoặc `.dispose()` cuối bài test hoặc trong teardown của fixture.
