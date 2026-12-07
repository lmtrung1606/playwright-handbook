import { test, expect } from '@playwright/test';

const HUB_URL = 'http://127.0.0.1:4174';

test.describe('Study Hub v2 (Next.js + Tailwind CSS) — SDD & Responsive Verification', () => {
  test('US1: Desktop 1440x900 hiển thị đủ 42 bài chi tiết, lọc đúng 21 bài Junior, tô màu code & TOC @smoke', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(HUB_URL);

    // Kiểm tra tên trang web là Playwright Handbook và không lộ chữ SDD lên giao diện
    await expect(page).toHaveTitle(/Playwright Handbook/);
    await expect(page.locator('#topbar-brand')).toContainText('Playwright Handbook');
    await expect(page.locator('body')).not.toContainText('SDD');

    // Mục lục cột phải hiển thị trên Desktop rộng (>= xl)
    await expect(page.locator('#lesson-toc')).toBeVisible();
    await expect(page.locator('#lesson-toc')).toContainText('Trên trang này');

    // Khối code có tô màu cú pháp (.tok-kw)
    await expect(page.locator('.code-block .tok-kw').first()).toBeVisible();

    // Bộ lọc 🎯 Junior (21) hiển thị chính xác 21 bài cốt lõi
    await page.locator('#level-filter-pills').getByRole('button', { name: /Junior \(21\)/ }).click();
    await expect(page.locator('#lesson-list .lesson-item')).toHaveCount(21);

    // Chọn một bài ở chặng sau (C37) xác nhận đã có sẵn đầy đủ 4 bước lý thuyết chi tiết
    await page.locator('#lesson-list .lesson-item[data-lesson-id="C37"]').click();
    await expect(page.locator('#sec-step1')).toBeVisible();
    await expect(page.locator('#sec-step2')).toBeVisible();
    await expect(page.locator('#sec-step3')).toBeVisible();
    await expect(page.locator('#sec-step4')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('US3 & US4: Flashcards SRS, Quiz Soi Bug, Cheat Sheet & Ghi chú cá nhân hoạt động mượt @smoke', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 850 });
    await page.goto(HUB_URL);

    // Lưu ghi chú cá nhân ở C01 và tải lại trang kiểm chứng lưu bền localStorage
    await page.locator('#personal-note-input').fill('Ghi nhớ: 1 test = 1 behavior & ROI!');
    await page.reload();
    await expect(page.locator('#personal-note-input')).toHaveValue(
      'Ghi nhớ: 1 test = 1 behavior & ROI!',
    );

    // Mở tab Luyện Phản Xạ -> Lật thẻ Flashcard & đánh giá
    await page.locator('.nav-tabs').getByRole('button', { name: 'Luyện Phản Xạ' }).click();
    await page.locator('#flashcard-flip-box').click();
    await expect(page.locator('#flashcard-flip-box')).toContainText('Đáp án mẫu:');
    await page.getByRole('button', { name: /Thuộc làu/ }).click();

    // Chuyển sang Quiz & Soi Bug Code -> Trả lời đúng câu Q01
    await page.getByRole('button', { name: /Quiz & Soi Bug Code/ }).click();
    await page.locator('.quiz-option[data-qid="Q01"][data-opt="0"]').click();
    await expect(page.getByText('✅ Chính xác!')).toBeVisible();

    // Chuyển sang Cheat Sheet -> Lọc từ khóa 403 tức thì
    await page.locator('.nav-tabs').getByRole('button', { name: 'Cheat Sheet' }).click();
    await page.locator('#cheat-search-input').fill('403');
    await expect(page.locator('#view-cheatsheet')).toContainText('403 No Permission');
  });

  test('US2: iPhone 16 (393x852), Mobile nhỏ (360x800) & Tablet (768x1024) KHÔNG đè chữ Topbar & 0px tràn ngang @smoke', async ({
    page,
  }) => {
    // Kiểm thử chính xác kích thước iPhone 16 (393 x 852) trong ảnh người dùng gửi!
    await page.setViewportSize({ width: 393, height: 852 });
    await page.goto(HUB_URL);

    // Chứng minh toán học bằng Bounding Box: Cụm chữ AutoBase bên trái KHÔNG BAO GIỜ chạm/đè lên cụm huy hiệu bên phải!
    const brandBox = await page.locator('#topbar-brand').boundingBox();
    const actionsBox = await page.locator('#topbar-actions').boundingBox();
    expect(brandBox).not.toBeNull();
    expect(actionsBox).not.toBeNull();
    const gapBetweenBrandAndActions = actionsBox!.x - (brandBox!.x + brandBox!.width);
    expect(gapBetweenBrandAndActions, 'Khoảng cách trống trên Topbar iPhone 16 (393px)').toBeGreaterThanOrEqual(16);

    // Chữ "Playwright Handbook" hiển thị trọn vẹn 100%, không bị cắt dấu "..." trên iPhone 16!
    const isTitleTruncated = await page
      .locator('#topbar-title-text')
      .evaluate((el) => el.scrollWidth > el.clientWidth);
    expect(isTitleTruncated, 'Tiêu đề Playwright Handbook không bị cắt chữ trên iPhone 16').toBe(false);

    const checkNoOverflow = async (label: string) => {
      const dims = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(dims.scrollWidth, `Tràn khung ngang ở màn hình ${label}`).toBeLessThanOrEqual(dims.innerWidth);
    };

    await checkNoOverflow('iPhone 16 (393x852) Handbook C01');

    // Mở ngăn kéo danh mục bài học (Slide-over Drawer), chọn bài C20 -> Drawer tự đóng
    await page.locator('#mobile-drawer-btn').click();
    await expect(page.locator('#lesson-sidebar')).toHaveClass(/open/);
    await page.locator('#lesson-list .lesson-item[data-lesson-id="C20"]').click();
    await expect(page.locator('#lesson-sidebar')).not.toHaveClass(/open/);
    await expect(page.locator('.lesson-title')).toContainText('C20');
    await checkNoOverflow('iPhone 16 Handbook C20');

    // Chuyển qua toàn bộ 5 chế độ bằng thanh điều hướng đáy (Bottom Navigation Bar)
    for (const tab of ['practice', 'cheatsheet', 'report', 'mistakes'] as const) {
      await page.locator(`.bottom-nav-btn[data-tab="${tab}"]`).click();
      await checkNoOverflow(`iPhone 16 Tab ${tab}`);
    }

    // Kiểm tra thêm màn hình Android nhỏ 360x800 và iPad 768x1024
    await page.setViewportSize({ width: 360, height: 800 });
    await page.locator('.bottom-nav-btn[data-tab="handbook"]').click();
    const b360 = await page.locator('#topbar-brand').boundingBox();
    const a360 = await page.locator('#topbar-actions').boundingBox();
    expect(a360!.x - (b360!.x + b360!.width)).toBeGreaterThanOrEqual(8);
    await checkNoOverflow('Compact Mobile 360x800');

    await page.setViewportSize({ width: 768, height: 1024 });
    await checkNoOverflow('Tablet 768x1024');
  });
});
