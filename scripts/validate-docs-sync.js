/**
 * AUTOBASE SDD — DOCS-AS-SINGLE-SOURCE-OF-TRUTH (SSOT) VALIDATOR
 * Kiểm chứng tự động tính nhất quán 1:1 giữa:
 *   1) STUDY_PROGRESS.md (Lộ trình & Trạng thái học gốc)
 *   2) .agents/skills/autobase-concept-tutor/references/concept-catalog.md (Từ điển gia sư)
 *   3) study-hub/data/*.js (Kho dữ liệu Web Study Hub v2)
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const PROGRESS_PATH = path.join(ROOT, 'STUDY_PROGRESS.md');
const CATALOG_PATH = path.join(ROOT, '.agents', 'skills', 'autobase-concept-tutor', 'references', 'concept-catalog.md');
const DATA_FILES = [
  path.join(ROOT, 'study-hub', 'data', 'curriculum-part1.js'),
  path.join(ROOT, 'study-hub', 'data', 'curriculum-part2.js'),
  path.join(ROOT, 'study-hub', 'data', 'practice-tools.js'),
  path.join(ROOT, 'study-hub', 'data', 'study-data.js'),
];

const errors = [];
function fail(msg) {
  errors.push(msg);
}

// 1. Parse STUDY_PROGRESS.md
const progressMd = fs.readFileSync(PROGRESS_PATH, 'utf8');
const progressMap = new Map();
const lineRegex = /^- \[([ ~cx])\] \[(Junior|Middle|Senior)\] \*\*(C\d{2}) — ([^*]+)\*\*/gm;
let match;
while ((match = lineRegex.exec(progressMd)) !== null) {
  const [, mark, levelLabel, id, title] = match;
  const statusMap = {
    ' ': 'not_started',
    '~': 'theory_done',
    c: 'code_passed',
    x: 'mastered',
  };
  progressMap.set(id, {
    id,
    status: statusMap[mark],
    level: levelLabel.toLowerCase(),
    title: title.trim(),
  });
}

if (progressMap.size !== 42) {
  fail(`STUDY_PROGRESS.md phải có đúng 42 bài định nghĩa chuẩn format, nhưng đọc được ${progressMap.size} bài.`);
}

// 2. Parse concept-catalog.md
const catalogMd = fs.readFileSync(CATALOG_PATH, 'utf8');
const catalogIds = new Set();
const catRegex = /^### (C\d{2}) — /gm;
while ((match = catRegex.exec(catalogMd)) !== null) {
  catalogIds.add(match[1]);
}
if (catalogIds.size !== 42) {
  fail(`concept-catalog.md phải có đủ 42 mục ### Cxx — ..., nhưng tìm thấy ${catalogIds.size} mục.`);
}

// 3. Load study-hub/data/*.js into VM sandbox
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const file of DATA_FILES) {
  if (!fs.existsSync(file)) {
    fail(`Thiếu file dữ liệu: ${path.relative(ROOT, file)}`);
  } else {
    vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: file });
  }
}

const hubData = sandbox.window.STUDY_HUB_DATA;
if (!hubData || !Array.isArray(hubData.lessons)) {
  fail('window.STUDY_HUB_DATA.lessons không tồn tại hoặc không phải mảng.');
} else {
  if (hubData.lessons.length !== 42) {
    fail(`STUDY_HUB_DATA.lessons phải có 42 bài, hiện có ${hubData.lessons.length} bài.`);
  }

  const counts = { junior: 0, middle: 0, senior: 0 };

  hubData.lessons.forEach((lesson, idx) => {
    const expectedId = `C${String(idx + 1).padStart(2, '0')}`;
    if (lesson.id !== expectedId) {
      fail(`Thứ tự bài học lệch ở vị trí ${idx}: mong đợi ${expectedId}, nhận được ${lesson.id}`);
    }

    if (counts[lesson.level] !== undefined) counts[lesson.level] += 1;
    else fail(`${lesson.id}: level không hợp lệ "${lesson.level}"`);

    const pItem = progressMap.get(lesson.id);
    if (!pItem) {
      fail(`${lesson.id} có trong Web nhưng không khớp dòng nào trong STUDY_PROGRESS.md`);
    } else {
      if (pItem.level !== lesson.level) {
        fail(`${lesson.id}: level lệch giữa STUDY_PROGRESS.md (${pItem.level}) và Web (${lesson.level})`);
      }
      if (pItem.status !== lesson.status) {
        fail(`${lesson.id}: status lệch giữa STUDY_PROGRESS.md (${pItem.status}) và Web (${lesson.status})`);
      }
      if (pItem.title !== lesson.title) {
        fail(`${lesson.id}: tiêu đề lệch giữa STUDY_PROGRESS.md ("${pItem.title}") và Web ("${lesson.title}")`);
      }
    }

    if (!catalogIds.has(lesson.id)) {
      fail(`${lesson.id} thiếu trong concept-catalog.md`);
    }

    // Kiểm tra 100% độ phủ deepTheory theo data-model.md
    const dt = lesson.deepTheory;
    if (!dt) {
      fail(`${lesson.id}: deepTheory bị null (vi phạm FR-002 / SC-001).`);
    } else {
      if (!dt.analogy || !Array.isArray(dt.coreMechanics) || dt.coreMechanics.length < 3) {
        fail(`${lesson.id}: deepTheory thiếu analogy hoặc có ít hơn 3 coreMechanics.`);
      }
      if (!dt.codeWalkthrough || !dt.codeWalkthrough.code) {
        fail(`${lesson.id}: deepTheory thiếu codeWalkthrough.`);
      }
      if (!Array.isArray(dt.antiPatterns) || dt.antiPatterns.length < 2) {
        fail(`${lesson.id}: deepTheory cần tối thiểu 2 antiPatterns.`);
      }
      if (!Array.isArray(dt.interviewQA) || dt.interviewQA.length < 1) {
        fail(`${lesson.id}: deepTheory cần tối thiểu 1 câu hỏi interviewQA.`);
      }
    }

    if (lesson.status === 'mastered' && !lesson.myReport) {
      fail(`${lesson.id}: status là mastered nhưng thiếu myReport.`);
    }
  });

  if (counts.junior !== 21 || counts.middle !== 14 || counts.senior !== 7) {
    fail(
      `Phân bổ cấp độ không khớp chuẩn data-model.md (21/14/7): nhận được junior=${counts.junior}, middle=${counts.middle}, senior=${counts.senior}`,
    );
  }

  if (!Array.isArray(hubData.quizChallenges) || hubData.quizChallenges.length < 18) {
    fail(`quizChallenges cần tối thiểu 18 câu hỏi, hiện có ${(hubData.quizChallenges || []).length}.`);
  }

  if (!Array.isArray(hubData.cheatSheet) || hubData.cheatSheet.length < 6) {
    fail(`cheatSheet cần tối thiểu 6 nhóm chuyên đề, hiện có ${(hubData.cheatSheet || []).length}.`);
  }
}

if (errors.length > 0) {
  console.error('❌ SSOT VALIDATION FAILED:');
  errors.forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
}

console.log('✅ SSOT VALIDATION PASSED!');
console.log('  - 42/42 bài khớp 100% giữa STUDY_PROGRESS.md, concept-catalog.md và Web Study Hub');
console.log('  - Phân tầng chuẩn: 21 Junior Core | 14 Middle | 7 Senior');
console.log(`  - ${hubData.quizChallenges.length} câu Quiz/Soi Bug & ${hubData.cheatSheet.length} nhóm Cheat Sheet sẵn sàng.`);
