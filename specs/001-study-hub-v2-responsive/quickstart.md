# Quickstart & Validation Guide (`001-study-hub-v2-responsive`)

## 1. Kiểm Định Đồng Bộ Tài Liệu (Docs-as-SSOT Gate)

Chạy lệnh sau để xác minh `STUDY_PROGRESS.md`, `concept-catalog.md` và toàn bộ dữ liệu Web khớp nhau 100%:

```powershell
npm run docs:validate
```

Kết quả mong đợi: Báo cáo `SSOT VALIDATION PASSED` (đủ 42 bài `C01`–`C42`, đúng tỷ lệ `21 junior / 14 middle / 7 senior`, 42/42 bài có `deepTheory`, >=18 câu Quiz và đầy đủ Cheat Sheet).

## 2. Mở Học Trên Máy Tính & Điện Thoại Cùng Mạng Wi-Fi

```powershell
npm run hub
```

- **Trên máy tính:** Mở `http://127.0.0.1:4174` (hoặc bấm đúp trực tiếp file `study-hub/index.html` khi không có mạng).
- **Trên điện thoại / iPad (cùng mạng Wi-Fi):** Nhập địa chỉ `http://<IP-LAN-in-trên-terminal>:4174` lên trình duyệt Safari/Chrome của điện thoại để đọc bài, lật Flashcard và làm Quiz bằng 1 tay.
- **Đồng bộ ghi chú giữa Máy tính & Điện thoại:** Vào tab **Report Tiến Độ** → dùng nút **Xuất file tiến độ (.json)** / **Nhập file tiến độ**.

## 3. Chạy Kiểm Thử Tự Động Giao Diện & Responsive

```powershell
npx playwright test practice/00-platform/study-hub-v2.spec.ts --project=chromium
```

Kiểm chứng tự động:
1. Lọc đúng 21 bài `🎯 Junior Core` và đọc được đầy đủ lý thuyết cả các bài ở chặng sau (`C07`–`C42`).
2. Hoạt động mượt của **Flashcards SRS**, **Quiz Soi Bug**, **Cheat Sheet** và **Ghi chú cá nhân**.
3. Khung nhìn điện thoại (`375x812`) & Tablet (`768x1024`) mở/đóng Drawer mượt, chuyển tab bằng Bottom Nav và **0px tràn ngang (`scrollWidth <= innerWidth`)**.
