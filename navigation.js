// ============ NAV ============
// Возврат строится по логическим родительским экранам, а не по каждому
// техническому вызову функции. Для каждого сценария сохраняем точку входа.
const navReturnTargets = Object.create(null);

function navSnapshot() {
  return {
    view: state.view,
    currentTrainingId: state.currentTrainingId,
    currentExerciseId: state.currentExerciseId,
    programIndex: state.programIndex,
    programsGender: state.programsGender,
    programsOpenGender: state.programsOpenGender,
    planOpenWeek: state.planOpenWeek,
    planOpenPhase: state.planOpenPhase,
    programPhase: state.programPhase,
    progressExercise: state.progressExercise,
    scrollY: window.scrollY
  };
}

function rememberNavReturn(key, snapshot = navSnapshot()) {
  navReturnTargets[key] = { ...snapshot };
}

function restoreNavSnapshot(snapshot) {
  if (!snapshot) return false;
  state.view = snapshot.view;
  state.currentTrainingId = snapshot.currentTrainingId ?? null;
  state.currentExerciseId = snapshot.currentExerciseId ?? null;
  state.programIndex = snapshot.programIndex ?? null;
  state.programsGender = snapshot.programsGender;
  state.programsOpenGender = snapshot.programsOpenGender;
  state.planOpenWeek = snapshot.planOpenWeek;
  state.planOpenPhase = snapshot.planOpenPhase;
  state.programPhase = snapshot.programPhase;
  state.progressExercise = snapshot.progressExercise;
  render();
  requestAnimationFrame(() => window.scrollTo(0, snapshot.scrollY || 0));
  return true;
}

function goBack() {
  const view = state.view;
  if (view === 'exercise') {
    if (restoreNavSnapshot(navReturnTargets.exercise)) return;
    state.view = 'training';
    state.currentExerciseId = null;
    render();
    return;
  }
  if (view === 'training') {
    const training = getCurrentTraining();
    if (training && training.planRef) {
      if (restoreNavSnapshot(navReturnTargets.plan)) return;
      state.view = 'plan';
      state.currentExerciseId = null;
      render();
      return;
    }
    if (restoreNavSnapshot(navReturnTargets.training)) return;
    goHome();
    return;
  }
  if (view === 'plan') {
    if (restoreNavSnapshot(navReturnTargets.plan)) return;
    goHome();
    return;
  }
  if (view === 'program_detail') {
    if (restoreNavSnapshot(navReturnTargets.program_detail)) return;
    state.view = 'programs';
    render();
    return;
  }
  if (view === 'programs_list') {
    state.view = 'programs';
    state.programIndex = null;
    render();
    return;
  }
  if (view !== 'home') goHome();
}

function goHome() {
  state.view = 'home'; state.currentTrainingId = null; state.currentExerciseId = null;
  for (const key of Object.keys(navReturnTargets)) delete navReturnTargets[key];
  render();
  window.dispatchEvent(new Event('skfit:safe-to-reload'));
}
function openAllTrainings() {
  state.view = 'all'; render();
}
function openPrograms() { state.view = 'programs'; render(); }
function toggleProgramsSection(gender) {
  state.programsOpenGender = state.programsOpenGender === gender ? null : gender;
  render();
}
function openProgramFromSection(gender, index) {
  state.programsGender = gender;
  openProgramDetail(index);
}
function openProgramsList(gender) {
  state.programsGender = gender;
  state.view = 'programs_list';
  render();
}
function backToPrograms() { state.view = 'programs'; render(); }
function openTraining(id) {
  rememberNavReturn('training', navSnapshot());
  state.currentTrainingId = id; state.currentExerciseId = null; state.view = 'training'; render();
}
function openExercise(id) {
  rememberNavReturn('exercise', navSnapshot());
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
