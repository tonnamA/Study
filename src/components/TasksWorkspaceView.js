import {
  state,
  getCourseById,
  getColorMeta,
  getEffectiveDueInfo,
  getTaskVisualStatus,
  getCalendarSyncState,
  isCurrentAcademicYear,
  getTaskLabels,
  toggleTaskLabel,
  getDueTimestamp
} from '../state/store.js';
import { upsertCalendarEventForCoursework } from '../services/calendarApiService.js';

const STATUS_CARD_THEMES = {
  MISSING: {
    card: 'bg-rose-50/75 border-rose-200 hover:border-rose-300',
    cardSelected: 'bg-rose-50 border-rose-500 ring-2 ring-rose-500/20',
    badge: 'bg-rose-600 text-white',
    label: 'เลยกำหนดส่ง',
    descText: 'text-rose-900/80',
    metaText: 'text-rose-900 font-semibold',
    divider: 'border-rose-200/70',
    icon: '<svg width="12" height="12" class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
  },
  URGENT: {
    card: 'bg-amber-50/85 border-amber-300 hover:border-amber-400',
    cardSelected: 'bg-amber-50 border-amber-500 ring-2 ring-amber-500/25',
    badge: 'bg-amber-500 text-stone-950',
    label: 'ด่วน (ภายใน 48 ชม.)',
    descText: 'text-amber-950/80',
    metaText: 'text-amber-950 font-semibold',
    divider: 'border-amber-200/80',
    icon: '<svg width="12" height="12" class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>'
  },
  TODO: {
    card: 'bg-white border-stone-200/90 hover:border-warmamber-400',
    cardSelected: 'bg-warmamber-50/35 border-warmamber-500 ring-2 ring-warmamber-400/25',
    badge: 'bg-warmamber-100 text-warmamber-900 border border-warmamber-300',
    label: 'กำลังทำ (To-do)',
    descText: 'text-stone-600',
    metaText: 'text-stone-800 font-semibold',
    divider: 'border-stone-100',
    icon: '<svg width="12" height="12" class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>'
  },
  NODUEDATE: {
    card: 'bg-stone-50/80 border-dashed border-stone-300 hover:border-stone-400',
    cardSelected: 'bg-stone-100/80 border-stone-500 ring-2 ring-stone-400/20',
    badge: 'bg-stone-200 text-stone-800',
    label: 'ยังไม่กำหนดวันส่ง',
    descText: 'text-stone-600',
    metaText: 'text-amber-900 font-semibold',
    divider: 'border-stone-200/80',
    icon: '<svg width="12" height="12" class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>'
  },
  TURNED_IN: {
    card: 'bg-softgreen-50/50 border-softgreen-200 hover:border-softgreen-300',
    cardSelected: 'bg-softgreen-50 border-softgreen-600 ring-2 ring-softgreen-500/20',
    badge: 'bg-softgreen-600 text-white',
    label: 'ส่งแล้ว',
    descText: 'text-softgreen-900/75',
    metaText: 'text-softgreen-800 font-medium',
    divider: 'border-softgreen-200/60',
    icon: '<svg width="12" height="12" class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>'
  }
};

const STATUS_PRIORITY_ORDER = {
  MISSING: 0,
  URGENT: 1,
  TODO: 2,
  NODUEDATE: 3,
  TURNED_IN: 4
};

export function renderTaskStatusStrip(activeYearTasks, renderAllCallback) {
  const strip = document.getElementById('taskStatusStrip');
  if (!strip) return;

  const counts = {
    ALL: activeYearTasks.length,
    MISSING: 0,
    URGENT: 0,
    TODO: 0,
    NODUEDATE: 0,
    TURNED_IN: 0
  };

  activeYearTasks.forEach(cw => {
    const vStatus = getTaskVisualStatus(cw);
    if (counts[vStatus] !== undefined) counts[vStatus]++;
  });

  const pills = [
    {
      key: 'ALL',
      label: 'ทั้งหมด',
      count: counts.ALL,
      dot: 'bg-stone-700',
      activeCls: 'bg-stone-900 text-white border-stone-900 shadow-warm-xs',
      idleCls: 'bg-white hover:bg-stone-50 text-stone-800 border-stone-200'
    },
    {
      key: 'MISSING',
      label: 'เลยกำหนด',
      count: counts.MISSING,
      dot: 'bg-rose-600',
      activeCls: 'bg-rose-600 text-white border-rose-600 shadow-warm-xs',
      idleCls: 'bg-rose-50/70 hover:bg-rose-100/80 text-rose-900 border-rose-200'
    },
    {
      key: 'URGENT',
      label: 'ด่วน ≤ 48 ชม.',
      count: counts.URGENT,
      dot: 'bg-amber-500',
      activeCls: 'bg-amber-500 text-stone-950 border-amber-500 shadow-warm-xs',
      idleCls: 'bg-amber-50/80 hover:bg-amber-100 text-amber-950 border-amber-200'
    },
    {
      key: 'TODO',
      label: 'กำลังทำ',
      count: counts.TODO,
      dot: 'bg-warmamber-400',
      activeCls: 'bg-warmamber-500 text-stone-950 border-warmamber-500 shadow-warm-xs',
      idleCls: 'bg-white hover:bg-warmamber-50 text-stone-800 border-stone-200'
    },
    {
      key: 'NODUEDATE',
      label: 'ไม่มีวันส่ง',
      count: counts.NODUEDATE,
      dot: 'bg-stone-400',
      activeCls: 'bg-stone-700 text-white border-stone-700 shadow-warm-xs',
      idleCls: 'bg-stone-100/80 hover:bg-stone-200/70 text-stone-700 border-stone-200'
    },
    {
      key: 'TURNED_IN',
      label: 'ส่งแล้ว',
      count: counts.TURNED_IN,
      dot: 'bg-softgreen-600',
      activeCls: 'bg-softgreen-600 text-white border-softgreen-600 shadow-warm-xs',
      idleCls: 'bg-softgreen-50/70 hover:bg-softgreen-100/70 text-softgreen-900 border-softgreen-200'
    }
  ];

  strip.innerHTML = pills.map(p => {
    const isActive = state.selectedStatusFilter === p.key;
    const dotClass = isActive ? 'bg-white/90' : p.dot;
    return `
      <button type="button" data-status-pill="${p.key}" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${isActive ? p.activeCls : p.idleCls}">
        <span class="w-2 h-2 rounded-full shrink-0 ${dotClass}"></span>
        <span>${p.label}</span>
        <span class="px-1.5 py-0.2 rounded-md text-[11px] font-bold ${isActive ? 'bg-black/15' : 'bg-black/5'}">${p.count}</span>
      </button>
    `;
  }).join('');

  strip.querySelectorAll('[data-status-pill]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedStatusFilter = btn.getAttribute('data-status-pill');
      renderAllCallback();
    });
  });
}

export function renderTaskCourseFilterPills(renderAllCallback) {
  const container = document.getElementById('taskCourseFilterPills');
  if (!container) return;

  const isAllActive = state.selectedCourseId === 'ALL';
  const html = [
    `<button type="button" data-task-course="ALL" class="px-3 py-1 rounded-lg text-xs font-semibold border transition ${
      isAllActive
        ? 'bg-stone-900 text-white border-stone-900 shadow-warm-xs'
        : 'bg-white hover:bg-stone-50 text-stone-700 border-stone-200'
    }">ทุกรายวิชา</button>`
  ];

  state.courses.forEach(course => {
    const colorMeta = getColorMeta(course.colorId);
    const isActive = state.selectedCourseId === course.id;
    html.push(`
      <button type="button" data-task-course="${course.id}" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition ${
        isActive
          ? `${colorMeta.badgeBg} ring-2 ring-stone-900/15 shadow-warm-xs`
          : 'bg-white hover:bg-stone-50 text-stone-700 border-stone-200'
      }">
        <span class="w-2 h-2 rounded-full shrink-0" style="background-color: ${colorMeta.hex}"></span>
        <span>${course.shortCode}</span>
      </button>
    `);
  });

  container.innerHTML = html.join('');
  container.querySelectorAll('[data-task-course]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedCourseId = btn.getAttribute('data-task-course');
      renderAllCallback();
    });
  });
}

export function renderCourseWorkList(renderAllCallback) {
  const container = document.getElementById('courseWorkListContainer');
  if (!container) return;

  // Strictly enforce Year >= 2026 (2569) everywhere in tasks
  const activeYearTasks = state.courseWork.filter(cw => isCurrentAcademicYear(cw));

  // Render Task-Section-only Status Strip & Course Filter
  renderTaskStatusStrip(activeYearTasks, renderAllCallback);
  renderTaskCourseFilterPills(renderAllCallback);

  const q = state.searchQuery.trim().toLowerCase();

  const filtered = activeYearTasks.filter(cw => {
    if (state.selectedCourseId !== 'ALL' && cw.courseId !== state.selectedCourseId) return false;

    const vStatus = getTaskVisualStatus(cw);
    if (state.selectedStatusFilter !== 'ALL' && vStatus !== state.selectedStatusFilter) return false;

    const labels = getTaskLabels(cw.id);
    if (state.selectedTaskLabelFilter === 'IMPORTANT' && !labels.important) return false;
    if (state.selectedTaskLabelFilter === 'HARD' && !labels.hard) return false;

    if (q) {
      const course = getCourseById(cw.courseId);
      const hay = `${cw.title} ${cw.description} ${course.name} ${course.shortCode}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  // Sort Tasks cleanly
  const sorted = [...filtered].sort((a, b) => {
    const statusA = getTaskVisualStatus(a);
    const statusB = getTaskVisualStatus(b);

    if (state.taskSortMode === 'STATUS_GROUP') {
      const orderDiff = STATUS_PRIORITY_ORDER[statusA] - STATUS_PRIORITY_ORDER[statusB];
      if (orderDiff !== 0) return orderDiff;
      return getDueTimestamp(a) - getDueTimestamp(b);
    }

    // Default DUE_ASC: Keep Turned-in tasks neatly below pending work unless explicitly filtered
    if (state.selectedStatusFilter === 'ALL') {
      const aDone = statusA === 'TURNED_IN' ? 1 : 0;
      const bDone = statusB === 'TURNED_IN' ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
    }
    return getDueTimestamp(a) - getDueTimestamp(b);
  });

  if (sorted.length === 0) {
    container.innerHTML = `
      <div class="bg-white rounded-2xl p-8 border border-stone-200 text-center space-y-2 shadow-warm-xs">
        <p class="text-sm font-semibold text-stone-800">ไม่พบภาระงานปี 2569 ที่ตรงกับเงื่อนไข</p>
        <p class="text-xs text-stone-500">ลองกดเลือก "ทั้งหมด" ที่แถบสถานะหรือล้างคำค้นหาเพื่อดูรายการอื่น</p>
      </div>
    `;
    return;
  }

  container.innerHTML = sorted.map(cw => {
    const course = getCourseById(cw.courseId);
    const colorMeta = getColorMeta(course.colorId);
    const dueInfo = getEffectiveDueInfo(cw);
    const vStatus = getTaskVisualStatus(cw);
    const theme = STATUS_CARD_THEMES[vStatus];
    const syncState = getCalendarSyncState(cw);
    const isSelected = state.selectedCourseWorkId === cw.id;
    const labels = getTaskLabels(cw.id);

    // Calendar sync pill & quick action
    let syncBadge = '';
    let quickActionBtn = '';
    if (syncState.status === 'SYNCED') {
      syncBadge = `
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/90 text-softgreen-800 border border-softgreen-300">
          <svg width="11" height="11" class="w-3 h-3 text-softgreen-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          อยู่ในปฏิทินแล้ว
        </span>
      `;
      quickActionBtn = `<button type="button" data-inspect-id="${cw.id}" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-stone-50 text-stone-700 border border-stone-200 transition">แก้ไขปฏิทิน</button>`;
    } else if (syncState.status === 'DRIFTED') {
      syncBadge = `
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-950 border border-amber-300">
          วันส่งเปลี่ยน
        </span>
      `;
      quickActionBtn = `<button type="button" data-quick-sync="${cw.id}" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-stone-950 shadow-warm-xs transition">อัปเดตปฏิทิน</button>`;
    } else {
      if (dueInfo.hasDueDate) {
        quickActionBtn = `<button type="button" data-quick-sync="${cw.id}" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-warmamber-500 hover:bg-warmamber-600 text-stone-950 shadow-warm-xs transition-all active:scale-[0.98]">+ ลง Calendar</button>`;
      } else {
        quickActionBtn = `<button type="button" data-inspect-id="${cw.id}" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-white transition">ตั้งวันส่งเอง</button>`;
      }
    }

    return `
      <article data-card-id="${cw.id}" class="cw-card rounded-2xl p-4 sm:p-5 border transition-all cursor-pointer shadow-warm-xs ${
        isSelected ? theme.cardSelected : theme.card
      }">
        <!-- Top Row: Clear Color-Coded Course + Status + Quick Labels -->
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-bold border ${colorMeta.badgeBg}">
              <span class="w-2 h-2 rounded-full shrink-0" style="background-color: ${colorMeta.hex}"></span>
              ${course.shortCode}
            </span>

            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${theme.badge}">
              ${theme.icon}
              <span>${theme.label}</span>
            </span>

            ${syncBadge}
          </div>

          <div class="flex items-center gap-1.5" onclick="event.stopPropagation()">
            <button type="button" data-toggle-label="${cw.id}::important" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold transition-all border ${
              labels.important
                ? 'bg-rose-600 text-white border-rose-600 shadow-warm-xs'
                : 'bg-white/80 hover:bg-rose-50 text-stone-500 hover:text-rose-700 border-stone-200'
            }" title="สลับป้ายสำคัญ">
              <svg width="11" height="11" class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>
              <span>สำคัญ</span>
            </button>
            <button type="button" data-toggle-label="${cw.id}::hard" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold transition-all border ${
              labels.hard
                ? 'bg-purple-700 text-white border-purple-700 shadow-warm-xs'
                : 'bg-white/80 hover:bg-purple-50 text-stone-500 hover:text-purple-700 border-stone-200'
            }" title="สลับป้ายงานยาก">
              <svg width="11" height="11" class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              <span>งานยาก</span>
            </button>
          </div>
        </div>

        <!-- Title & Description -->
        <h3 class="text-sm sm:text-base font-bold text-stone-900 leading-snug ${vStatus === 'TURNED_IN' ? 'line-through decoration-softgreen-600/40' : ''}">${cw.title}</h3>
        <p class="text-xs sm:text-[13px] ${theme.descText} mt-1 line-clamp-2 leading-relaxed">${cw.description || 'ไม่มีคำอธิบายเพิ่มเติม'}</p>

        <!-- Footer: Deadline + Points + Classroom Link + Calendar Action -->
        <div class="mt-3.5 pt-3 border-t ${theme.divider} flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-3 text-xs">
            <span class="inline-flex items-center gap-1.5 ${theme.metaText}">
              <svg width="14" height="14" class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span>${dueInfo.readable}</span>
            </span>
            ${cw.maxPoints ? `<span class="text-stone-600 font-medium">${cw.maxPoints} คะแนน</span>` : ''}
            <a href="${cw.alternateLink}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" class="inline-flex items-center gap-1 text-stone-600 hover:text-stone-900 hover:underline font-medium transition">
              <span>Classroom</span>
              <svg width="12" height="12" class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>
          </div>

          <div class="flex items-center gap-2" onclick="event.stopPropagation()">
            ${quickActionBtn}
          </div>
        </div>
      </article>
    `;
  }).join('');

  container.querySelectorAll('.cw-card').forEach(card => {
    card.addEventListener('click', () => {
      state.selectedCourseWorkId = card.getAttribute('data-card-id');
      renderAllCallback();
    });
  });

  container.querySelectorAll('[data-inspect-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedCourseWorkId = btn.getAttribute('data-inspect-id');
      renderAllCallback();
    });
  });

  container.querySelectorAll('[data-quick-sync]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const cwId = btn.getAttribute('data-quick-sync');
      const cw = state.courseWork.find(item => item.id === cwId);
      if (cw) {
        state.selectedCourseWorkId = cw.id;
        await upsertCalendarEventForCoursework(cw, {}, renderAllCallback);
      }
    });
  });

  container.querySelectorAll('[data-toggle-label]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [cwId, labelKey] = btn.getAttribute('data-toggle-label').split('::');
      toggleTaskLabel(cwId, labelKey);
      renderAllCallback();
    });
  });
}
