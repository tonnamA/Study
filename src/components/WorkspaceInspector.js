import { CALENDAR_COLORS, STORAGE_KEYS } from '../config/constants.js';
import { state, getCourseById, getColorMeta, getEffectiveDueInfo, getCalendarSyncState, isCurrentAcademicYear } from '../state/store.js';
import { safeSetStorage } from '../services/storageService.js';
import { upsertCalendarEventForCoursework } from '../services/calendarApiService.js';
import { showToast } from './Modals.js';

export function renderWorkspaceInspector(renderAllCallback) {
  const container = document.getElementById('workspaceTaskInspector');
  if (!container) return;

  const activeTasks = state.courseWork.filter(cw => isCurrentAcademicYear(cw));
  const cw = activeTasks.find(item => item.id === state.selectedCourseWorkId) || activeTasks[0];
  if (!cw) {
    container.innerHTML = '<p class="text-xs text-stone-400 text-center py-6">เลือกชิ้นงานจากรายการด้านซ้ายเพื่อตั้งค่าก่อนส่งเข้า Google Calendar</p>';
    return;
  }

  const course = getCourseById(cw.courseId);
  const colorMeta = getColorMeta(course.colorId);
  const dueInfo = getEffectiveDueInfo(cw);
  const syncState = getCalendarSyncState(cw);
  const existingEvt = syncState.event;
  const activeColorId = existingEvt ? existingEvt.colorId : course.colorId;
  const personalNote = existingEvt ? existingEvt.personalNote : '';

  const colorOptionsHtml = CALENDAR_COLORS.map(c => `
    <option value="${c.id}" ${String(activeColorId) === String(c.id) ? 'selected' : ''}>${c.name}</option>
  `).join('');

  container.innerHTML = `
    <div class="space-y-4">
      <div class="flex items-start justify-between gap-2 pb-3 border-b border-stone-100">
        <div>
          <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-bold border ${colorMeta.badgeBg}">
            <span class="w-1.5 h-1.5 rounded-full" style="background-color: ${colorMeta.hex}"></span>
            ${course.shortCode}
          </span>
          <h3 class="text-sm sm:text-base font-bold text-stone-900 leading-snug mt-1.5">${cw.title}</h3>
        </div>
      </div>

      <div class="text-xs flex items-center gap-1.5 ${dueInfo.hasDueDate ? 'text-stone-700' : 'text-amber-900 font-medium'}">
        <svg width="14" height="14" class="w-3.5 h-3.5 text-warmamber-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        ${dueInfo.hasDueDate
          ? `<span>กำหนดส่ง: <strong class="text-stone-900 font-semibold">${dueInfo.readable}</strong></span>`
          : '<span>ชิ้นงานนี้ยังไม่ได้ระบุวันส่ง สามารถตั้งวันส่งส่วนตัวได้ด้านล่าง</span>'}
      </div>

      <div class="pt-3 border-t border-stone-100 space-y-2.5">
        <label class="block text-xs font-bold text-stone-800">
          ${!cw.dueDate ? 'กำหนดวันและเวลาส่งส่วนตัว' : 'รูปแบบเวลาใน Google Calendar'}
        </label>

        ${!cw.dueDate ? `
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <span class="block text-[11px] text-stone-500 mb-1">เลือกวันที่ส่ง</span>
              <input id="wsCustomDateInput" type="date" min="2026-01-01" value="${dueInfo.dateStr || '2026-11-20'}" class="w-full px-3 py-1.5 text-xs rounded-xl border border-stone-200 bg-stone-50/50 text-stone-900 focus:bg-white focus:border-warmamber-400 focus:ring-2 focus:ring-warmamber-300/20 focus:outline-none transition" />
            </div>
            <div>
              <span class="block text-[11px] text-stone-500 mb-1">เวลาส่ง (เว้นว่าง = ตลอดวัน)</span>
              <input id="wsCustomTimeInput" type="time" value="${dueInfo.timeStr || '23:59'}" class="w-full px-3 py-1.5 text-xs rounded-xl border border-stone-200 bg-stone-50/50 text-stone-900 focus:bg-white focus:border-warmamber-400 focus:ring-2 focus:ring-warmamber-300/20 focus:outline-none transition" />
            </div>
          </div>
          <button id="wsApplyCustomDueBtn" type="button" class="w-full py-1.5 rounded-lg text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-white transition-all shadow-warm-xs">
            บันทึกวันส่งส่วนตัว
          </button>
        ` : `
          <label class="flex items-start gap-2 text-xs text-stone-700 cursor-pointer select-none">
            <input id="wsForceAllDayCheckbox" type="checkbox" ${dueInfo.isAllDay ? 'checked' : ''} class="mt-0.5 rounded border-stone-300 text-warmamber-600 focus:ring-warmamber-400/20" />
            <span class="leading-relaxed">บันทึกเป็น <strong class="text-stone-900">All-day Event (ตลอดวัน)</strong> แทนบล็อกเวลา 1 ชั่วโมงก่อนถึงกำหนด</span>
          </label>
        `}
      </div>

      <div class="pt-3 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-semibold text-stone-700 mb-1">ชื่ออีเวนต์ในปฏิทิน</label>
          <input id="wsTitleInput" type="text" value="[${course.shortCode}] ${cw.title}" class="w-full px-3 py-1.5 text-xs rounded-xl border border-stone-200 bg-stone-50/50 text-stone-900 focus:bg-white focus:border-warmamber-400 focus:ring-2 focus:ring-warmamber-300/20 focus:outline-none transition" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-stone-700 mb-1">สีประจำวิชาใน Calendar</label>
          <select id="wsColorSelect" class="w-full px-3 py-1.5 text-xs rounded-xl border border-stone-200 bg-stone-50/50 text-stone-900 focus:bg-white focus:border-warmamber-400 focus:ring-2 focus:ring-warmamber-300/20 focus:outline-none transition">${colorOptionsHtml}</select>
        </div>
      </div>

      <div class="pt-3 border-t border-stone-100">
        <label class="block text-xs font-semibold text-stone-700 mb-1">โน้ตเตือนความจำส่วนตัว</label>
        <textarea id="wsPersonalNoteInput" rows="2" placeholder="ใส่โน้ตเตือนตัวเอง เช่น จุดที่ต้องตรวจทานก่อนส่ง..." class="w-full px-3 py-1.5 text-xs rounded-xl border border-stone-200 bg-stone-50/50 text-stone-900 placeholder-stone-400 focus:bg-white focus:border-warmamber-400 focus:ring-2 focus:ring-warmamber-300/20 focus:outline-none transition">${personalNote}</textarea>
      </div>

      <button id="wsSubmitCalendarBtn" type="button" class="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-stone-950 shadow-warm-xs hover:shadow-warm-sm transition-all active:scale-[0.99] bg-warmamber-500 hover:bg-warmamber-600">
        ${syncState.status === 'DRIFTED' ? 'อัปเดตวันส่งใหม่ลง Google Calendar' : 'บันทึกเข้า Google Calendar'}
      </button>
    </div>
  `;

  const applyCustomDueBtn = document.getElementById('wsApplyCustomDueBtn');
  if (applyCustomDueBtn) {
    applyCustomDueBtn.addEventListener('click', () => {
      const dateVal = document.getElementById('wsCustomDateInput').value;
      const timeVal = document.getElementById('wsCustomTimeInput').value;
      state.customDueDates[cw.id] = { dateStr: dateVal, timeStr: timeVal || '' };
      safeSetStorage(STORAGE_KEYS.CUSTOM_DUE, state.customDueDates);
      renderAllCallback();
      showToast('บันทึกกำหนดส่งส่วนตัวเรียบร้อยแล้ว', 'success');
    });
  }

  const submitBtn = document.getElementById('wsSubmitCalendarBtn');
  if (submitBtn) {
    submitBtn.addEventListener('click', async () => {
      await upsertCalendarEventForCoursework(cw, {
        customTitle: document.getElementById('wsTitleInput')?.value || '',
        colorId: document.getElementById('wsColorSelect')?.value || course.colorId,
        personalNote: document.getElementById('wsPersonalNoteInput')?.value || '',
        forceAllDay: Boolean(document.getElementById('wsForceAllDayCheckbox')?.checked)
      }, renderAllCallback);
    });
  }
}

export function renderCalendarEventsFeed(renderAllCallback) {
  const container = document.getElementById('calendarEventsFeed');
  if (!container) return;

  const events = Object.values(state.calendarMap || {});

  container.innerHTML = `
    <div class="flex items-center justify-between pb-3 border-b border-stone-100">
      <h3 class="text-sm font-bold text-stone-900 tracking-tight flex items-center gap-1.5">
        <svg width="16" height="16" class="w-4 h-4 text-warmamber-700 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
        <span>รายการใน Google Calendar</span>
      </h3>
      <span class="text-xs font-semibold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-md border border-stone-200">${events.length} รายการ</span>
    </div>
  `;

  if (events.length === 0) {
    container.innerHTML += '<p class="text-xs text-stone-400 text-center py-4">ยังไม่มีงานที่ซิงก์ลง Google Calendar</p>';
    return;
  }

  const eventsListHtml = events.map(evt => {
    const colorMeta = getColorMeta(evt.colorId);
    return `
      <div class="py-2.5 flex items-start justify-between gap-2.5 hover:bg-stone-50/60 px-2 rounded-lg transition">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full shrink-0" style="background-color: ${colorMeta.hex}"></span>
            <p class="text-xs font-bold text-stone-900 truncate">${evt.summary}</p>
          </div>
          <p class="text-[11px] text-stone-500 mt-0.5 flex items-center gap-1">
            <svg width="12" height="12" class="w-3 h-3 text-stone-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            ${evt.displayTime}
          </p>
        </div>
        <button type="button" data-remove-cal="${evt.courseWorkId}" class="text-xs text-stone-400 hover:text-rose-600 p-1 transition" title="ลบออกจากปฏิทิน">
          <svg width="14" height="14" class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    `;
  }).join('');

  container.innerHTML += `<div class="divide-y divide-stone-100 mt-1">${eventsListHtml}</div>`;

  container.querySelectorAll('[data-remove-cal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-remove-cal');
      delete state.calendarMap[key];
      safeSetStorage(STORAGE_KEYS.CALENDAR_MAP, state.calendarMap);
      renderAllCallback();
    });
  });
}
