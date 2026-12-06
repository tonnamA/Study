import { STORAGE_KEYS, MIN_ACTIVE_YEAR } from '../config/constants.js';
import { state } from '../state/store.js';
import { safeSetStorage } from './storageService.js';
import { showToast } from '../components/Modals.js';

export function extractClassroomAttachments(materialsArr) {
  const results = [];
  materialsArr.forEach(item => {
    if (item.driveFile && item.driveFile.driveFile) {
      const df = item.driveFile.driveFile;
      results.push({
        type: 'PDF_SLIDE',
        title: df.title || 'Google Drive File',
        url: df.alternateLink || 'https://drive.google.com'
      });
    } else if (item.youtubeVideo) {
      results.push({
        type: 'VIDEO',
        title: item.youtubeVideo.title || 'YouTube Video',
        url: item.youtubeVideo.alternateLink || 'https://youtube.com'
      });
    } else if (item.link) {
      results.push({
        type: 'LINK_DOC',
        title: item.link.title || item.link.url || 'External Link',
        url: item.link.url || '#'
      });
    } else if (item.form) {
      results.push({
        type: 'LINK_DOC',
        title: item.form.title || 'Google Form',
        url: item.form.formUrl || '#'
      });
    }
  });
  return results;
}

export async function fetchLiveGoogleData(renderCallback) {
  if (!state.accessToken) {
    showToast('กรุณากดยืนยันตัวตน Google OAuth ก่อนดึงข้อมูลจริง', 'warning');
    return;
  }
  showToast('กำลังดึงรายวิชา งาน สถานะการส่ง และสื่อการสอนจาก Google Classroom...', 'info');
  const headers = { Authorization: `Bearer ${state.accessToken}` };

  try {
    const coursesRes = await fetch('https://classroom.googleapis.com/v1/courses?courseStates=ACTIVE', { headers });
    if (!coursesRes.ok) throw new Error('ดึงรายวิชาไม่สำเร็จ (ตรวจสอบสิทธิ์ Classroom API)');
    const coursesJson = await coursesRes.json();
    const rawCourses = coursesJson.courses || [];

    const paletteIds = ['9', '2', '6', '3', '7', '10', '1', '4', '5', '11'];
    state.courses = rawCourses.map((c, idx) => ({
      id: c.id,
      name: c.name,
      section: c.section || '',
      courseState: c.courseState,
      colorId: paletteIds[idx % paletteIds.length],
      shortCode: (c.name || 'COURSE').split(':')[0].slice(0, 10),
      alternateLink: c.alternateLink || 'https://classroom.google.com'
    }));

    const allTopics = [];
    const allCourseWork = [];
    const allMaterials = [];

    await Promise.all(state.courses.map(async (course) => {
      const [cwRes, subRes, topRes, matRes] = await Promise.all([
        fetch(`https://classroom.googleapis.com/v1/courses/${course.id}/courseWork`, { headers }),
        fetch(`https://classroom.googleapis.com/v1/courses/${course.id}/courseWork/-/studentSubmissions?userId=me`, { headers }),
        fetch(`https://classroom.googleapis.com/v1/courses/${course.id}/topics`, { headers }),
        fetch(`https://classroom.googleapis.com/v1/courses/${course.id}/courseWorkMaterials`, { headers })
      ]);

      const cwJson = cwRes.ok ? await cwRes.json() : {};
      const subJson = subRes.ok ? await subRes.json() : {};
      const topJson = topRes.ok ? await topRes.json() : {};
      const matJson = matRes.ok ? await matRes.json() : {};

      const submissionsByCw = {};
      (subJson.studentSubmissions || []).forEach(sub => {
        submissionsByCw[sub.courseWorkId] = {
          state: sub.state || 'NEW',
          late: Boolean(sub.late)
        };
      });

      (topJson.topic || []).forEach(t => {
        allTopics.push({
          courseId: course.id,
          topicId: t.topicId,
          name: t.name
        });
      });

      (cwJson.courseWork || []).forEach(cw => {
        const dueYear = cw.dueDate && cw.dueDate.year ? Number(cw.dueDate.year) : null;
        const createdYear = cw.creationTime ? Number(String(cw.creationTime).slice(0, 4)) : null;
        if (dueYear !== null && dueYear < MIN_ACTIVE_YEAR) return;
        if (dueYear === null && createdYear !== null && !isNaN(createdYear) && createdYear < MIN_ACTIVE_YEAR) return;

        const extractedMats = extractClassroomAttachments(cw.materials || []);
        allCourseWork.push({
          id: cw.id,
          courseId: course.id,
          topicId: cw.topicId || `general_${course.id}`,
          title: cw.title,
          description: cw.description || '',
          workType: cw.workType || 'ASSIGNMENT',
          maxPoints: cw.maxPoints || null,
          dueDate: cw.dueDate || null,
          dueTime: cw.dueTime || null,
          creationTime: cw.creationTime || null,
          alternateLink: cw.alternateLink || course.alternateLink,
          submission: submissionsByCw[cw.id] || { state: 'NEW', late: false },
          materials: extractedMats
        });

        extractedMats.forEach((att, i) => {
          allMaterials.push({
            id: `cwatt_${cw.id}_${i}`,
            courseId: course.id,
            topicId: cw.topicId || `general_${course.id}`,
            title: `[ไฟล์แนบจากงาน: ${cw.title}] ${att.title}`,
            matType: att.type,
            postedDate: (cw.creationTime || '').slice(0, 10) || 'Recent',
            url: att.url,
            examTip: 'ไฟล์ประกอบจากชิ้นงานในรายวิชา'
          });
        });
      });

      (matJson.courseWorkMaterial || []).forEach(m => {
        const attachments = extractClassroomAttachments(m.materials || []);
        if (attachments.length === 0) {
          allMaterials.push({
            id: m.id,
            courseId: course.id,
            topicId: m.topicId || `general_${course.id}`,
            title: m.title,
            matType: 'LINK_DOC',
            postedDate: (m.creationTime || '').slice(0, 10) || 'Recent',
            url: m.alternateLink || course.alternateLink,
            examTip: m.description || 'สื่อการสอนประจำบทเรียน'
          });
        } else {
          attachments.forEach((att, idx) => {
            allMaterials.push({
              id: `${m.id}_${idx}`,
              courseId: course.id,
              topicId: m.topicId || `general_${course.id}`,
              title: `${m.title} — ${att.title}`,
              matType: att.type,
              postedDate: (m.creationTime || '').slice(0, 10) || 'Recent',
              url: att.url,
              examTip: m.description || 'สื่อการสอนประจำบทเรียน'
            });
          });
        }
      });
    }));

    const calRes = await fetch(
      'https://www.googleapis.com/calendar/v3/calendars/primary/events?privateExtendedProperty=source%3Dclassroom-workspace&maxResults=250',
      { headers }
    );
    if (calRes.ok) {
      const calJson = await calRes.json();
      const newCalMap = { ...state.calendarMap };
      (calJson.items || []).forEach(evt => {
        const priv = (evt.extendedProperties && evt.extendedProperties.private) || {};
        if (priv.courseWorkId) {
          newCalMap[priv.courseWorkId] = {
            eventId: evt.id,
            courseWorkId: priv.courseWorkId,
            courseId: priv.courseId || '',
            summary: evt.summary || '',
            syncedDueSignature: priv.syncedDueSignature || '',
            displayTime: evt.start ? (evt.start.dateTime || evt.start.date) : '',
            isAllDay: Boolean(evt.start && evt.start.date),
            colorId: evt.colorId || '9',
            reminders: [1440, 60],
            personalNote: priv.personalNote || '',
            htmlLink: evt.htmlLink || 'https://calendar.google.com',
            extendedProperties: { private: priv }
          };
        }
      });
      state.calendarMap = newCalMap;
      safeSetStorage(STORAGE_KEYS.CALENDAR_MAP, state.calendarMap);
    }

    state.topics = allTopics;
    state.courseWork = allCourseWork;
    state.courseWorkMaterials = allMaterials;
    if (state.courseWork.length > 0) {
      state.selectedCourseWorkId = state.courseWork[0].id;
    }
    if (renderCallback) renderCallback();
    showToast(`ซิงก์ข้อมูลสำเร็จ: ${state.courses.length} วิชา, ${state.courseWork.length} งาน`, 'success');
  } catch (err) {
    showToast(err.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลจาก Google API', 'error');
  }
}
