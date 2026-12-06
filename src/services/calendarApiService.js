import { STORAGE_KEYS } from '../config/constants.js';
import { state, getCourseById, getEffectiveDueInfo } from '../state/store.js';
import { safeSetStorage } from './storageService.js';
import { showToast } from '../components/Modals.js';

export function buildCalendarEventPayload(cw, options) {
  const course = getCourseById(cw.courseId);
  const dueInfo = getEffectiveDueInfo(cw);
  const summary = options.customTitle || `[${course.shortCode}] ${cw.title}`;
  const descriptionLines = [
    `📚 รายวิชา: ${course.name}`,
    `📌 ชิ้นงาน: ${cw.title}`,
    cw.maxPoints ? `🎯 คะแนนเต็ม: ${cw.maxPoints} คะแนน` : null,
    cw.description ? `\n📝 รายละเอียดงาน:\n${cw.description}` : null,
    options.personalNote ? `\n💡 โน้ตส่วนตัว:\n${options.personalNote}` : null,
    `\n🔗 ลิงก์เปิดส่งงานใน Google Classroom:\n${cw.alternateLink}`
  ].filter(Boolean).join('\n');

  let startObj = {};
  let endObj = {};
  let displayTime = '';

  if (options.forceAllDay || dueInfo.isAllDay || !dueInfo.timeStr) {
    startObj = { date: dueInfo.dateStr };
    const d = new Date(`${dueInfo.dateStr}T00:00:00`);
    d.setDate(d.getDate() + 1);
    const endDateStr = d.toISOString().slice(0, 10);
    endObj = { date: endDateStr };
    displayTime = `${dueInfo.dateStr} (All-day Event)`;
  } else {
    const endDateTime = new Date(`${dueInfo.dateStr}T${dueInfo.timeStr}:00`);
    const startDateTime = new Date(endDateTime.getTime() - 60 * 60 * 1000);
    const pad = n => String(n).padStart(2, '0');
    const startTimeStr = `${pad(startDateTime.getHours())}:${pad(startDateTime.getMinutes())}`;
    startObj = { dateTime: `${dueInfo.dateStr}T${startTimeStr}:00+07:00` };
    endObj = { dateTime: `${dueInfo.dateStr}T${dueInfo.timeStr}:00+07:00` };
    displayTime = `${dueInfo.dateStr}, ${startTimeStr} - ${dueInfo.timeStr}`;
  }

  const reminderOverrides = (options.reminders || [1440, 60]).map(mins => ({
    method: 'popup',
    minutes: Number(mins)
  }));

  return {
    resource: {
      summary,
      description: descriptionLines,
      colorId: String(options.colorId || course.colorId || '9'),
      start: startObj,
      end: endObj,
      reminders: {
        useDefault: false,
        overrides: reminderOverrides
      },
      extendedProperties: {
        private: {
          source: 'classroom-workspace',
          courseId: cw.courseId,
          courseWorkId: cw.id,
          syncedDueSignature: dueInfo.signature,
          personalNote: options.personalNote || ''
        }
      }
    },
    displayTime,
    dueSignature: dueInfo.signature
  };
}

export async function upsertCalendarEventForCoursework(cw, customOptions = {}, renderCallback = null) {
  const dueInfo = getEffectiveDueInfo(cw);
  if (!dueInfo.hasDueDate) {
    state.selectedCourseWorkId = cw.id;
    if (renderCallback) renderCallback();
    showToast('งานชิ้นนี้ยังไม่มีกำหนดส่ง กรุณาเลือกวันส่งในแผง Workspace ด้านขวาก่อนบันทึก', 'warning');
    return false;
  }

  const course = getCourseById(cw.courseId);
  const existing = state.calendarMap[cw.id];
  const mergedOptions = {
    colorId: customOptions.colorId || (existing ? existing.colorId : course.colorId),
    reminders: customOptions.reminders || (existing ? existing.reminders : [1440, 60]),
    personalNote: customOptions.personalNote !== undefined ? customOptions.personalNote : (existing ? existing.personalNote : ''),
    forceAllDay: Boolean(customOptions.forceAllDay),
    customTitle: customOptions.customTitle || ''
  };

  const built = buildCalendarEventPayload(cw, mergedOptions);

  if (state.dataSourceMode === 'live' && state.accessToken) {
    try {
      const isPatch = Boolean(existing && existing.eventId && !existing.eventId.startsWith('cal_evt_demo'));
      const url = isPatch
        ? `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(existing.eventId)}`
        : 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
      const method = isPatch ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${state.accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(built.resource)
      });

      if (!res.ok) throw new Error('ไม่สามารถบันทึกอีเวนต์ลง Google Calendar ได้');
      const savedEvt = await res.json();
      state.calendarMap[cw.id] = {
        eventId: savedEvt.id,
        courseWorkId: cw.id,
        courseId: cw.courseId,
        summary: savedEvt.summary,
        syncedDueSignature: built.dueSignature,
        displayTime: built.displayTime,
        isAllDay: Boolean(built.resource.start.date),
        colorId: built.resource.colorId,
        reminders: mergedOptions.reminders,
        personalNote: mergedOptions.personalNote,
        htmlLink: savedEvt.htmlLink || 'https://calendar.google.com',
        extendedProperties: built.resource.extendedProperties
      };
      safeSetStorage(STORAGE_KEYS.CALENDAR_MAP, state.calendarMap);
      if (renderCallback) renderCallback();
      showToast(isPatch ? `อัปเดตวันส่ง "${cw.title}" บน Google Calendar แล้ว` : `เพิ่ม "${cw.title}" ลง Google Calendar (primary) แล้ว`, 'success');
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    }
  }

  const isUpdate = Boolean(existing);
  const eventId = existing ? existing.eventId : `cal_evt_demo_${cw.id}_${Date.now().toString().slice(-4)}`;
  state.calendarMap[cw.id] = {
    eventId,
    courseWorkId: cw.id,
    courseId: cw.courseId,
    summary: built.resource.summary,
    syncedDueSignature: built.dueSignature,
    displayTime: built.displayTime,
    isAllDay: Boolean(built.resource.start.date),
    colorId: built.resource.colorId,
    reminders: mergedOptions.reminders,
    personalNote: mergedOptions.personalNote,
    htmlLink: 'https://calendar.google.com/calendar/r',
    extendedProperties: built.resource.extendedProperties
  };
  safeSetStorage(STORAGE_KEYS.CALENDAR_MAP, state.calendarMap);
  if (renderCallback) renderCallback();
  showToast(
    isUpdate
      ? `อัปเดตอีเวนต์ "${built.resource.summary}" ในปฏิทินหลักเรียบร้อยแล้ว!`
      : `เพิ่ม "${built.resource.summary}" ลงปฏิทินหลัก (พร้อม extendedProperties.private) แล้ว!`,
    'success'
  );
  return true;
}
