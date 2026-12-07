/**
 * AUTOBASE STUDY HUB v2 — CANONICAL DATA AGGREGATOR
 * Gom dữ liệu từ các module thành phần vào window.STUDY_HUB_DATA
 * Hoạt động 100% ở cả chế độ mở file tĩnh (file://) lẫn HTTP / LAN Server.
 */
(function () {
  const part1 = window.STUDY_HUB_PART1 || { lessons: [] };
  const part2 = window.STUDY_HUB_PART2 || { lessons: [] };
  const tools = window.STUDY_HUB_TOOLS || { cheatSheet: [], quizChallenges: [] };

  window.STUDY_HUB_DATA = {
    profile: part1.profile,
    stages: part1.stages,
    mistakesFixedLog: part1.mistakesFixedLog || [],
    lessons: [...(part1.lessons || []), ...(part2.lessons || [])],
    cheatSheet: tools.cheatSheet || [],
    quizChallenges: tools.quizChallenges || [],
  };
})();
