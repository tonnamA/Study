import './style.css';
import { getInitialDemoData } from './data/demoData.js';
import { state, ensureInitialDemoCalendarEvents, isCurrentAcademicYear, getSubmissionCategory } from './state/store.js';
import { renderCourseWorkList } from './components/TasksWorkspaceView.js';
import { renderWorkspaceInspector, renderCalendarEventsFeed } from './components/WorkspaceInspector.js';
import { renderExamPrepHub } from './components/ExamPrepHubView.js';
import { initGoogleIdentityClient } from './services/googleAuthService.js';
import { showToast } from './components/Modals.js';

function updateSectionNavigation() {
  const tasksSection = document.getElementById('tasksSection');
  const examSection = document.getElementById('examSection');
  const isTasks = state.activeMainView === 'TASKS';

  if (tasksSection && examSection) {
    tasksSection.classList.toggle('hidden', !isTasks);
    examSection.classList.toggle('hidden', isTasks);
  }

  // Desktop Left Rail Buttons
  const navTasksBtn = document.getElementById('navTasksBtn');
  const navExamBtn = document.getElementById('navExamBtn');
  if (navTasksBtn && navExamBtn) {
    if (isTasks) {
      navTasksBtn.className = 'w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm font-semibold transition-all bg-warmamber-100 text-warmamber-950 border border-warmamber-300 shadow-warm-xs';
      navExamBtn.className = 'w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm font-medium transition-all text-stone-600 hover:bg-stone-50 hover:text-stone-900 border border-transparent';
    } else {
      navTasksBtn.className = 'w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm font-medium transition-all text-stone-600 hover:bg-stone-50 hover:text-stone-900 border border-transparent';
      navExamBtn.className = 'w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm font-semibold transition-all bg-warmamber-100 text-warmamber-950 border border-warmamber-300 shadow-warm-xs';
    }
  }

  // Mobile Top Tabs
  const mobTasksBtn = document.getElementById('mobileTabTasksBtn');
  const mobExamBtn = document.getElementById('mobileTabExamBtn');
  if (mobTasksBtn && mobExamBtn) {
    if (isTasks) {
      mobTasksBtn.className = 'px-2.5 py-1 rounded-md font-semibold bg-white text-stone-900 shadow-warm-xs';
      mobExamBtn.className = 'px-2.5 py-1 rounded-md font-medium text-stone-600';
    } else {
      mobTasksBtn.className = 'px-2.5 py-1 rounded-md font-medium text-stone-600';
      mobExamBtn.className = 'px-2.5 py-1 rounded-md font-semibold bg-white text-stone-900 shadow-warm-xs';
    }
  }

  // Update Rail Summary Badges
  const tasksBadge = document.getElementById('navTasksBadge');
  if (tasksBadge) {
    const pendingCount = state.courseWork
      .filter(cw => isCurrentAcademicYear(cw))
      .filter(cw => getSubmissionCategory(cw) !== 'TURNED_IN').length;
    tasksBadge.textContent = String(pendingCount);
  }

  const examBadge = document.getElementById('navExamBadge');
  if (examBadge) {
    const mats = state.courseWorkMaterials;
    const total = mats.length;
    let score = 0;
    mats.forEach(m => {
      const st = state.studyStatusMap[m.id] || 'UNREAD';
      if (st === 'MASTERED') score += 1;
      else if (st === 'REVIEWING') score += 0.5;
    });
    const pct = total > 0 ? Math.round((score / total) * 100) : 0;
    examBadge.textContent = `${pct}%`;
  }
}

function updateTaskControlsState() {
  document.querySelectorAll('.task-sort-btn').forEach(btn => {
    const mode = btn.getAttribute('data-task-sort');
    const isActive = state.taskSortMode === mode;
    btn.className = isActive
      ? 'task-sort-btn px-3 py-1.5 rounded-lg font-semibold bg-stone-900 text-white transition'
      : 'task-sort-btn px-3 py-1.5 rounded-lg font-medium text-stone-600 hover:text-stone-900 transition';
  });

  document.querySelectorAll('.task-label-filter').forEach(btn => {
    const key = btn.getAttribute('data-task-label');
    const isActive = state.selectedTaskLabelFilter === key;
    if (key === 'IMPORTANT') {
      btn.className = isActive
        ? 'task-label-filter inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold bg-rose-600 text-white shadow-warm-xs transition'
        : 'task-label-filter inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold bg-white border border-stone-200 text-stone-700 hover:bg-rose-50 hover:text-rose-800 transition';
    } else if (key === 'HARD') {
      btn.className = isActive
        ? 'task-label-filter inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold bg-purple-700 text-white shadow-warm-xs transition'
        : 'task-label-filter inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold bg-white border border-stone-200 text-stone-700 hover:bg-purple-50 hover:text-purple-800 transition';
    } else {
      btn.className = isActive
        ? 'task-label-filter px-2.5 py-1.5 rounded-lg font-semibold bg-stone-900 text-white transition'
        : 'task-label-filter px-2.5 py-1.5 rounded-lg font-semibold bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 transition';
    }
  });
}

function updateExamControlsState() {
  document.querySelectorAll('.exam-study-tab').forEach(btn => {
    const filter = btn.getAttribute('data-study-filter');
    const isActive = state.examStudyStatusFilter === filter;
    if (filter === 'REVIEWING') {
      btn.className = isActive
        ? 'exam-study-tab px-2.5 py-1.5 rounded-lg font-semibold bg-amber-500 text-stone-950 shadow-warm-xs transition'
        : 'exam-study-tab px-2.5 py-1.5 rounded-lg font-medium bg-white border border-stone-200 text-amber-800 hover:bg-amber-50 transition';
    } else if (filter === 'MASTERED') {
      btn.className = isActive
        ? 'exam-study-tab px-2.5 py-1.5 rounded-lg font-semibold bg-softgreen-600 text-white shadow-warm-xs transition'
        : 'exam-study-tab px-2.5 py-1.5 rounded-lg font-medium bg-white border border-stone-200 text-softgreen-700 hover:bg-softgreen-50 transition';
    } else {
      btn.className = isActive
        ? 'exam-study-tab px-2.5 py-1.5 rounded-lg font-semibold bg-stone-900 text-white shadow-warm-xs transition'
        : 'exam-study-tab px-2.5 py-1.5 rounded-lg font-medium bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 transition';
    }
  });

  const starredBtn = document.getElementById('examStarredToggleBtn');
  if (starredBtn) {
    starredBtn.className = state.examStarredOnly
      ? 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-warmamber-500 text-stone-950 shadow-warm-xs transition'
      : 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-stone-200 text-stone-700 hover:bg-warmamber-50 transition';
  }
}

export function renderAll() {
  updateSectionNavigation();
  updateTaskControlsState();
  updateExamControlsState();

  renderCourseWorkList(renderAll);
  renderWorkspaceInspector(renderAll);
  renderCalendarEventsFeed(renderAll);
  renderExamPrepHub(renderAll);
}

window.addEventListener('DOMContentLoaded', () => {
  const demo = getInitialDemoData();
  state.courses = demo.courses;
  state.topics = demo.topics;
  state.courseWork = demo.courseWork;
  state.courseWorkMaterials = demo.courseWorkMaterials;
  ensureInitialDemoCalendarEvents();

  // Top-level Section Switching
  const setSection = (sec) => {
    state.activeMainView = sec;
    renderAll();
  };
  document.getElementById('navTasksBtn')?.addEventListener('click', () => setSection('TASKS'));
  document.getElementById('navExamBtn')?.addEventListener('click', () => setSection('EXAM'));
  document.getElementById('mobileTabTasksBtn')?.addEventListener('click', () => setSection('TASKS'));
  document.getElementById('mobileTabExamBtn')?.addEventListener('click', () => setSection('EXAM'));

  // Section 1: Task Controls (Isolated)
  document.getElementById('taskSearchInput')?.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderCourseWorkList(renderAll);
  });

  document.querySelectorAll('.task-sort-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.taskSortMode = btn.getAttribute('data-task-sort');
      renderAll();
    });
  });

  document.querySelectorAll('.task-label-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedTaskLabelFilter = btn.getAttribute('data-task-label');
      renderAll();
    });
  });

  // Section 2: Exam Controls (Isolated)
  document.getElementById('examSearchInput')?.addEventListener('input', (e) => {
    state.examSearchQuery = e.target.value;
    renderExamPrepHub(renderAll);
  });

  document.querySelectorAll('.exam-study-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      state.examStudyStatusFilter = btn.getAttribute('data-study-filter');
      renderAll();
    });
  });

  document.getElementById('examStarredToggleBtn')?.addEventListener('click', () => {
    state.examStarredOnly = !state.examStarredOnly;
    renderAll();
  });

  // Google OAuth triggers
  const triggerAuth = () => {
    if (!state.clientId) {
      showToast('กรุณาตั้งค่า Google OAuth Client ID ก่อนเชื่อมต่อ', 'info');
      return;
    }
    if (initGoogleIdentityClient(renderAll) && state.tokenClient) {
      state.tokenClient.requestAccessToken({ prompt: 'consent' });
    }
  };
  document.getElementById('googleAuthBtn')?.addEventListener('click', triggerAuth);
  document.getElementById('mobileGoogleAuthBtn')?.addEventListener('click', triggerAuth);

  renderAll();
});
