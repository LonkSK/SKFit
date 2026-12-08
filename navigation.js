// ============ NAV ============
// ============ ИСТОРИЯ ПЕРЕХОДОВ (правка 3) ============
// Каждый переход запоминает снимок экрана, с которого ушли. Свайп с края
// снимает верхнюю запись и возвращает ровно на предыдущий экран — с той же
// раскрытой неделей плана, выбранным разделом программ и позицией прокрутки.
let navHistory = [];
function navSnapshot() {
  return {
    view: state.view,
    currentTrainingId: state.currentTrainingId,
    currentExerciseId: state.currentExerciseId,
    programIndex: state.programIndex,
    programsGender: state.programsGender,
    planOpenWeek: state.planOpenWeek,
    planOpenPhase: state.planOpenPhase,
    programPhase: state.programPhase,
    scrollY: window.scrollY
  };
}
function pushNav() {
  try {
    navHistory.push(navSnapshot());
    if (navHistory.length > 60) navHistory.shift();
  } catch (e) {}
}
// Кнопки «‹» и свайп с края ходят по одному стеку: поп-снимок — ровно тот
// экран, с которого был переход. Стек пуст — возврат на главную
function goBack() {
  const snap = navHistory.pop();
  if (!snap) { goHome(); return; }
  state.view = snap.view;
  state.currentTrainingId = snap.currentTrainingId;
  state.currentExerciseId = snap.currentExerciseId;
  state.programIndex = snap.programIndex;
  state.programsGender = snap.programsGender;
  state.planOpenWeek = snap.planOpenWeek;
  state.planOpenPhase = snap.planOpenPhase;
  state.programPhase = snap.programPhase;
  render();
  requestAnimationFrame(() => window.scrollTo(0, snap.scrollY || 0));
}

function goHome() {
  state.view = 'home'; state.currentTrainingId = null; state.currentExerciseId = null; render();
}
function openAllTrainings() {
  state.view = 'all'; render();
}
function openPrograms() { state.view = 'programs'; render(); }
function toggleProgramsSection(gender) {
  haptic(8);
  state.programsOpenGender = state.programsOpenGender === gender ? null : gender;
  render();
}
function openProgramFromSection(gender, index) {
  state.programsGender = gender;
  openProgramDetail(index);
}
function openProgramsList(gender) {
  haptic(12);
  state.programsGender = gender;
  state.view = 'programs_list';
  render();
}
function backToPrograms() { state.view = 'programs'; render(); }
function openTraining(id) {
  state.currentTrainingId = id; state.view = 'training'; render();
}
function openExercise(id) {
  state.currentExerciseId = id; state.view = 'exercise'; render();
}
function backToTraining() {
  state.view = 'training'; state.currentExerciseId = null; render();
}
function backToHomeOrAll() {
  state.currentTrainingId = null; state.currentExerciseId = null;
  state.view = 'home';
  render();
}
function showProgress() {
  state.view = 'progress'; render();
}
