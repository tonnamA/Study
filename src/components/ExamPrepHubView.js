import { STORAGE_KEYS } from '../config/constants.js';
import { state, getCourseById, getColorMeta } from '../state/store.js';
import { safeSetStorage } from '../services/storageService.js';

export function renderExamCourseFilterPills(renderAllCallback) {
  const container = document.getElementById('examCourseFilterPills');
  if (!container) return;

  const isAllActive = state.examSelectedCourseId === 'ALL';
  const html = [
    `<button type="button" data-exam-course="ALL" class="px-3 py-1 rounded-lg text-xs font-semibold border transition ${
      isAllActive
        ? 'bg-stone-900 text-white border-stone-900 shadow-warm-xs'
        : 'bg-white hover:bg-stone-50 text-stone-700 border-stone-200'
    }">ทุกรายวิชา</button>`
  ];

  state.courses.forEach(course => {
    const colorMeta = getColorMeta(course.colorId);
    const isActive = state.examSelectedCourseId === course.id;
    html.push(`
      <button type="button" data-exam-course="${course.id}" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition ${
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
  container.querySelectorAll('[data-exam-course]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.examSelectedCourseId = btn.getAttribute('data-exam-course');
      renderAllCallback();
    });
  });
}

export function renderExamPrepHub(renderAllCallback) {
  const grid = document.getElementById('courseReadinessGrid');
  const container = document.getElementById('examTopicsContainer');
  if (!grid || !container) return;

  renderExamCourseFilterPills(renderAllCallback);

  // Course Readiness Grid
  grid.innerHTML = state.courses.map(course => {
    const mats = state.courseWorkMaterials.filter(m => m.courseId === course.id);
    const total = mats.length;
    let mastered = 0;
    let reviewing = 0;
    mats.forEach(m => {
      const st = state.studyStatusMap[m.id] || 'UNREAD';
      if (st === 'MASTERED') mastered++;
      else if (st === 'REVIEWING') reviewing++;
    });
    const pct = total > 0 ? Math.round(((mastered + reviewing * 0.5) / total) * 100) : 0;
    const colorMeta = getColorMeta(course.colorId);
    const isSelectedCourse = state.examSelectedCourseId === course.id;

    return `
      <button type="button" data-readiness-course="${course.id}" class="text-left p-4 rounded-2xl bg-white border transition space-y-2.5 shadow-warm-xs hover:border-warmamber-300 ${
        isSelectedCourse ? 'border-stone-900 ring-2 ring-stone-900/10' : 'border-stone-200/90'
      }">
        <div class="flex items-center justify-between gap-2">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-bold border ${colorMeta.badgeBg}">
            <span class="w-2 h-2 rounded-full shrink-0" style="background-color: ${colorMeta.hex}"></span>
            ${course.shortCode}
          </span>
          <span class="text-sm font-bold text-stone-900">${pct}% พร้อมสอบ</span>
        </div>
        <p class="text-xs font-medium text-stone-700 truncate">${course.name}</p>
        <div class="w-full h-2 rounded-full bg-stone-100 overflow-hidden">
          <div class="h-full rounded-full transition-all duration-300" style="width: ${pct}%; background-color: ${colorMeta.hex}"></div>
        </div>
        <p class="text-[11px] text-stone-500">แม่นแล้ว ${mastered}/${total} ชีท • กำลังทวน ${reviewing}</p>
      </button>
    `;
  }).join('');

  grid.querySelectorAll('[data-readiness-course]').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-readiness-course');
      state.examSelectedCourseId = state.examSelectedCourseId === id ? 'ALL' : id;
      renderAllCallback();
    });
  });

  // Topics & Materials Filtering (Isolated to Exam Section)
  const q = state.examSearchQuery.trim().toLowerCase();

  const relevantTopics = state.topics.filter(t => {
    if (state.examSelectedCourseId !== 'ALL' && t.courseId !== state.examSelectedCourseId) return false;
    return true;
  });

  const topicBlocks = relevantTopics.map(topic => {
    const course = getCourseById(topic.courseId);
    const colorMeta = getColorMeta(course.colorId);
    const rawMats = state.courseWorkMaterials.filter(m => m.topicId === topic.topicId);

    const filteredMats = rawMats.filter(m => {
      const st = state.studyStatusMap[m.id] || 'UNREAD';
      const isStarred = Boolean(state.starredMaterialsMap[m.id]);

      if (state.examStudyStatusFilter !== 'ALL' && st !== state.examStudyStatusFilter) return false;
      if (state.examStarredOnly && !isStarred) return false;
      if (q) {
        const hay = `${m.title} ${m.examTip || ''} ${topic.name} ${course.shortCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filteredMats.length === 0 && (state.examStudyStatusFilter !== 'ALL' || state.examStarredOnly || q)) {
      return '';
    }

    const savedNote = state.topicNotesMap[topic.topicId] || '';

    const matsHtml = filteredMats.length > 0
      ? filteredMats.map(m => {
          const st = state.studyStatusMap[m.id] || 'UNREAD';
          const isStarred = Boolean(state.starredMaterialsMap[m.id]);

          // Color-coded row background by study mastery status
          let rowTint = 'bg-white';
          if (st === 'MASTERED') rowTint = 'bg-softgreen-50/40';
          else if (st === 'REVIEWING') rowTint = 'bg-amber-50/50';

          return `
            <div class="py-3.5 px-2 -mx-2 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${rowTint}">
              <div class="space-y-1">
                <div class="flex items-center gap-2">
                  <button type="button" data-star-id="${m.id}" class="text-stone-400 hover:text-warmamber-500 transition-colors shrink-0" title="${isStarred ? 'เลิกติดดาว' : 'ติดดาวชีทสำคัญ'}">
                    <svg width="16" height="16" class="w-4 h-4 shrink-0 ${isStarred ? 'fill-warmamber-400 text-warmamber-500' : 'text-stone-300 fill-none'}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>
                  </button>
                  <a href="${m.url}" target="_blank" rel="noopener noreferrer" class="text-xs sm:text-sm font-bold text-stone-900 hover:text-warmamber-800 hover:underline transition inline-flex items-center gap-1">
                    <span>${m.title}</span>
                    <svg width="12" height="12" class="w-3 h-3 text-stone-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                  </a>
                </div>
                ${m.examTip ? `
                  <p class="text-xs text-stone-700 pl-6 flex items-start gap-1.5">
                    <span class="text-warmamber-800 font-semibold shrink-0">แนวข้อสอบ:</span>
                    <span>${m.examTip}</span>
                  </p>
                ` : ''}
              </div>
              <div class="flex items-center gap-1 p-0.5 rounded-lg shrink-0 bg-stone-100 border border-stone-200 self-start sm:self-center">
                <button type="button" data-mat-status="${m.id}::UNREAD" class="px-2.5 py-1 rounded-md text-xs transition ${
                  st === 'UNREAD' ? 'bg-stone-800 text-white font-semibold shadow-warm-xs' : 'text-stone-600 hover:text-stone-900'
                }">ยังไม่อ่าน</button>
                <button type="button" data-mat-status="${m.id}::REVIEWING" class="px-2.5 py-1 rounded-md text-xs transition ${
                  st === 'REVIEWING' ? 'bg-amber-500 text-stone-950 font-semibold shadow-warm-xs' : 'text-stone-600 hover:text-amber-800'
                }">กำลังทวน</button>
                <button type="button" data-mat-status="${m.id}::MASTERED" class="px-2.5 py-1 rounded-md text-xs transition ${
                  st === 'MASTERED' ? 'bg-softgreen-600 text-white font-semibold shadow-warm-xs' : 'text-stone-600 hover:text-softgreen-800'
                }">แม่นแล้ว</button>
              </div>
            </div>
          `;
        }).join('')
      : '<p class="text-xs text-stone-400 py-4">ยังไม่มีเอกสารการสอนในหัวข้อนี้</p>';

    return `
      <section class="bg-white rounded-2xl border border-stone-200/90 shadow-warm-xs overflow-hidden">
        <div class="px-5 py-3.5 bg-stone-50/70 border-b border-stone-200/80 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-bold border ${colorMeta.badgeBg}">
              <span class="w-2 h-2 rounded-full shrink-0" style="background-color: ${colorMeta.hex}"></span>
              ${course.shortCode}
            </span>
            <h3 class="text-sm sm:text-base font-bold text-stone-900">${topic.name}</h3>
          </div>
          <span class="text-xs font-medium text-stone-500">${filteredMats.length} เอกสาร</span>
        </div>
        <div class="p-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-8 divide-y divide-stone-100">${matsHtml}</div>
          <div class="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-stone-100 pt-4 lg:pt-0 lg:pl-6 flex flex-col justify-between">
            <div>
              <label class="text-xs font-bold text-stone-900 block mb-1.5 flex items-center gap-1.5">
                <svg width="14" height="14" class="w-3.5 h-3.5 text-warmamber-700 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                <span>โน้ตสรุป / เก็งข้อสอบประจำบท</span>
              </label>
              <textarea data-topic-note="${topic.topicId}" rows="5" placeholder="บันทึกข้อควรจำ สรุปจุดสำคัญ..." class="w-full p-2.5 text-xs rounded-xl border border-stone-200 bg-stone-50/50 text-stone-900 placeholder-stone-400 focus:bg-white focus:border-warmamber-400 focus:ring-2 focus:ring-warmamber-300/20 focus:outline-none transition resize-none leading-relaxed">${savedNote}</textarea>
            </div>
            <p class="text-[11px] text-stone-400 mt-2 text-right">บันทึกอัตโนมัติในเครื่อง</p>
          </div>
        </div>
      </section>
    `;
  }).filter(Boolean);

  if (topicBlocks.length === 0) {
    container.innerHTML = `
      <div class="bg-white rounded-2xl p-8 border border-stone-200 text-center space-y-2 shadow-warm-xs">
        <p class="text-sm font-semibold text-stone-800">ไม่พบเอกสารเตรียมสอบที่ตรงกับตัวกรอง</p>
        <p class="text-xs text-stone-500">ลองกดเลือก "ทุกสถานะ" หรือล้างคำค้นหาด้านบน</p>
      </div>
    `;
    return;
  }

  container.innerHTML = topicBlocks.join('');

  container.querySelectorAll('[data-star-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-star-id');
      state.starredMaterialsMap[id] = !state.starredMaterialsMap[id];
      safeSetStorage(STORAGE_KEYS.STARRED_MATS, state.starredMaterialsMap);
      renderAllCallback();
    });
  });

  container.querySelectorAll('[data-mat-status]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [id, st] = btn.getAttribute('data-mat-status').split('::');
      state.studyStatusMap[id] = st;
      safeSetStorage(STORAGE_KEYS.STUDY_STATUS, state.studyStatusMap);
      renderAllCallback();
    });
  });

  container.querySelectorAll('[data-topic-note]').forEach(area => {
    area.addEventListener('input', () => {
      const id = area.getAttribute('data-topic-note');
      state.topicNotesMap[id] = area.value;
      safeSetStorage(STORAGE_KEYS.TOPIC_NOTES, state.topicNotesMap);
    });
  });
}
