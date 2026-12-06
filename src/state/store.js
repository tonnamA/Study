import { STORAGE_KEYS, CALENDAR_COLORS, MIN_ACTIVE_YEAR } from '../config/constants.js';
import { safeGetStorage, safeSetStorage } from '../services/storageService.js';

export const state = {
  // Active Top-Level Section: strictly 'TASKS' or 'EXAM'
  activeMainView: 'TASKS',

  // --- Section 1: Task & Deadline Workspace (Isolated State) ---
  selectedCourseId: 'ALL',
  selectedStatusFilter: 'ALL',
  selectedTaskLabelFilter: 'ALL',
  taskSortMode: 'DUE_ASC',
  searchQuery: '',
  selectedCourseWorkId: 'cw_103',

  // --- Section 2: Exam Prep Hub (Isolated State) ---
  examSelectedCourseId: 'ALL',
  examStudyStatusFilter: 'ALL',
  examStarredOnly: false,
  examSearchQuery: '',

  dataSourceMode: safeGetStorage(STORAGE_KEYS.MODE, 'demo'),
  clientId: safeGetStorage(STORAGE_KEYS.CLIENT_ID, import.meta.env?.VITE_GOOGLE_CLIENT_ID || ''),
  accessToken: null,
  tokenClient: null,

  courses: [],
  topics: [],
  courseWork: [],
  courseWorkMaterials: [],

  calendarMap: safeGetStorage(STORAGE_KEYS.CALENDAR_MAP, null),
  customDueDates: safeGetStorage(STORAGE_KEYS.CUSTOM_DUE, {}),
  studyStatusMap: safeGetStorage(STORAGE_KEYS.STUDY_STATUS, {
    'mat_201': 'MASTERED',
    'mat_202': 'REVIEWING',
    'mat_205': 'MASTERED',
    'mat_207': 'REVIEWING'
  }),
  starredMaterialsMap: safeGetStorage(STORAGE_KEYS.STARRED_MATS, {
    'mat_201': true,
    'mat_205': true,
    'mat_207': true
  }),
  topicNotesMap: safeGetStorage(STORAGE_KEYS.TOPIC_NOTES, {
    'top_cs1': 'จำความต่างระหว่าง Saga Orchestrator (มีตัวกลางสั่งการ) กับ Choreography (แต่ละบริการฟัง Event เอง) + การทำ Idempotent Consumer',
    'top_ds1': 'Ridge (L2) ย่อขนาดสัมประสิทธิ์เข้าใกล้ 0 แต่ไม่ตัดทิ้ง ส่วน Lasso (L1) ตัดฟีเจอร์ที่ไม่สำคัญให้เป็น 0 ได้เลย'
  }),

  taskLabelsMap: safeGetStorage(STORAGE_KEYS.TASK_LABELS, {
    'cw_101': { important: true, hard: true },
    'cw_102': { hard: true },
    'cw_103': { important: true }
  }),

  activeStudyTopic: null
};

export function ensureInitialDemoCalendarEvents() {
  if (state.calendarMap && Object.keys(state.calendarMap).length > 0) return;
  state.calendarMap = {
    'cw_102': {
      eventId: 'cal_evt_demo_102',
      courseWorkId: 'cw_102',
      courseId: 'course_ds204',
      summary: '[DS204] Jupyter Lab 3: Cross-Validation & Hyperparameter Tuning',
      syncedDueSignature: '2026-11-18T17:00',
      displayTime: '18 พ.ย. 2026, 16:00 - 17:00',
      isAllDay: false,
      colorId: '2',
      reminders: [1440, 60],
      personalNote: 'เตรียมรันกราฟ RMSE ให้เสร็จก่อนบ่ายสาม',
      htmlLink: 'https://calendar.google.com/calendar/r/eventedit/cal_evt_demo_102',
      extendedProperties: {
        private: {
          source: 'classroom-workspace',
          courseId: 'course_ds204',
          courseWorkId: 'cw_102'
        }
      }
    }
  };
  safeSetStorage(STORAGE_KEYS.CALENDAR_MAP, state.calendarMap);
}

export function getCourseById(courseId) {
  return state.courses.find(c => c.id === courseId) || {
    id: courseId,
    name: 'รายวิชาทั่วไป',
    shortCode: 'COURSE',
    colorId: '1'
  };
}

export function getColorMeta(colorId) {
  return CALENDAR_COLORS.find(c => c.id === String(colorId)) || CALENDAR_COLORS[0];
}

export function getEffectiveDueInfo(cw) {
  if (cw.dueDate && cw.dueDate.year && cw.dueDate.month && cw.dueDate.day) {
    const y = cw.dueDate.year;
    const m = String(cw.dueDate.month).padStart(2, '0');
    const d = String(cw.dueDate.day).padStart(2, '0');
    if (cw.dueTime && typeof cw.dueTime.hours === 'number') {
      const hh = String(cw.dueTime.hours).padStart(2, '0');
      const mm = String(cw.dueTime.minutes || 0).padStart(2, '0');
      return {
        hasDueDate: true,
        isCustom: false,
        isAllDay: false,
        dateStr: `${y}-${m}-${d}`,
        timeStr: `${hh}:${mm}`,
        signature: `${y}-${m}-${d}T${hh}:${mm}`,
        readable: `${cw.dueDate.day} พ.ย. ${y} • ${hh}:${mm} น.`
      };
    }
    return {
      hasDueDate: true,
      isCustom: false,
      isAllDay: true,
      dateStr: `${y}-${m}-${d}`,
      timeStr: '',
      signature: `${y}-${m}-${d}::ALLDAY`,
      readable: `${cw.dueDate.day} พ.ย. ${y} (ตลอดวัน)`
    };
  }

  const custom = state.customDueDates[cw.id];
  if (custom && custom.dateStr) {
    if (custom.timeStr) {
      return {
        hasDueDate: true,
        isCustom: true,
        isAllDay: false,
        dateStr: custom.dateStr,
        timeStr: custom.timeStr,
        signature: `${custom.dateStr}T${custom.timeStr}`,
        readable: `${custom.dateStr} • ${custom.timeStr} น. (ตั้งเอง)`
      };
    }
    return {
      hasDueDate: true,
      isCustom: true,
      isAllDay: true,
      dateStr: custom.dateStr,
      timeStr: '',
      signature: `${custom.dateStr}::ALLDAY`,
      readable: `${custom.dateStr} (ตั้งเอง - ตลอดวัน)`
    };
  }

  return {
    hasDueDate: false,
    isCustom: false,
    isAllDay: true,
    dateStr: '',
    timeStr: '',
    signature: 'NONE',
    readable: 'ยังไม่กำหนดวันส่ง'
  };
}

export function getSubmissionCategory(cw) {
  const subState = cw.submission ? cw.submission.state : 'NEW';
  const isLate = cw.submission ? Boolean(cw.submission.late) : false;
  if (subState === 'TURNED_IN' || subState === 'RETURNED') {
    return 'TURNED_IN';
  }
  if (isLate) {
    return 'MISSING';
  }
  const dueTs = getDueTimestamp(cw);
  if (Number.isFinite(dueTs) && dueTs < Date.now()) {
    return 'MISSING';
  }
  return 'TODO';
}

export function getTaskVisualStatus(cw) {
  const subCat = getSubmissionCategory(cw);
  const dueInfo = getEffectiveDueInfo(cw);
  if (subCat === 'TURNED_IN') return 'TURNED_IN';
  if (subCat === 'MISSING') return 'MISSING';
  if (!dueInfo.hasDueDate) return 'NODUEDATE';

  const diffHours = (getDueTimestamp(cw) - Date.now()) / (1000 * 60 * 60);
  if (diffHours <= 48) return 'URGENT';
  return 'TODO';
}

export function getCalendarSyncState(cw) {
  const synced = state.calendarMap[cw.id];
  if (!synced) {
    return { status: 'UNSYNCED', event: null };
  }
  const dueInfo = getEffectiveDueInfo(cw);
  if (dueInfo.hasDueDate && synced.syncedDueSignature !== dueInfo.signature) {
    return { status: 'DRIFTED', event: synced };
  }
  return { status: 'SYNCED', event: synced };
}

export function getTaskLabels(cwId) {
  const labels = state.taskLabelsMap[cwId] || {};
  return {
    important: Boolean(labels.important),
    hard: Boolean(labels.hard)
  };
}

export function toggleTaskLabel(cwId, labelKey) {
  if (!state.taskLabelsMap[cwId]) {
    state.taskLabelsMap[cwId] = { important: false, hard: false };
  }
  state.taskLabelsMap[cwId][labelKey] = !state.taskLabelsMap[cwId][labelKey];
  safeSetStorage(STORAGE_KEYS.TASK_LABELS, state.taskLabelsMap);
}

export function getTaskYear(cw) {
  if (cw.dueDate && cw.dueDate.year) {
    return Number(cw.dueDate.year);
  }
  const custom = state.customDueDates[cw.id];
  if (custom && custom.dateStr) {
    const y = parseInt(custom.dateStr.split('-')[0], 10);
    if (!isNaN(y)) return y;
  }
  if (cw.creationTime) {
    const cy = parseInt(String(cw.creationTime).slice(0, 4), 10);
    if (!isNaN(cy)) return cy;
  }
  return null;
}

/**
 * เฉพาะงานตั้งแต่ปี 2026 (พ.ศ. 2569) เป็นต้นไปเท่านั้น
 * งานปีก่อนหน้าจะไม่แสดงในทุกมุมมอง
 */
export function isCurrentAcademicYear(cw) {
  const year = getTaskYear(cw);
  if (year === null) return true; // งานใหม่ที่ยังไม่ระบุวันส่ง/creationTime
  return year >= MIN_ACTIVE_YEAR;
}

export function getDueTimestamp(cw) {
  const dueInfo = getEffectiveDueInfo(cw);
  if (!dueInfo.hasDueDate || !dueInfo.dateStr) {
    return Number.POSITIVE_INFINITY;
  }
  const time = dueInfo.timeStr || '23:59';
  const iso = `${dueInfo.dateStr}T${time}:00`;
  const t = new Date(iso).getTime();
  return isNaN(t) ? Number.POSITIVE_INFINITY : t;
}
