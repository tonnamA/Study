export const MIN_ACTIVE_YEAR = 2026; // พ.ศ. 2569 — ไม่แสดงงานก่อนปี 2569

export const STORAGE_KEYS = {
  CLIENT_ID: 'cs_oauth_client_id',
  MODE: 'cs_data_mode',
  CALENDAR_MAP: 'cs_calendar_event_map_v1',
  CUSTOM_DUE: 'cs_custom_due_dates_v1',
  STUDY_STATUS: 'cs_material_study_status_v1',
  STARRED_MATS: 'cs_material_starred_v1',
  TOPIC_NOTES: 'cs_topic_short_notes_v1',
  TASK_LABELS: 'cs_task_user_labels_v1'
};

export const OAUTH_SCOPES = [
  'https://www.googleapis.com/auth/classroom.courses.readonly',
  'https://www.googleapis.com/auth/classroom.coursework.me.readonly',
  'https://www.googleapis.com/auth/classroom.courseworkmaterials.readonly',
  'https://www.googleapis.com/auth/classroom.topics.readonly',
  'https://www.googleapis.com/auth/calendar.events'
].join(' ');

export const CALENDAR_COLORS = [
  { id: '1', name: 'Lavender (ม่วงอ่อน)', hex: '#7986cb', badgeBg: 'bg-indigo-100 text-indigo-900 border-indigo-200' },
  { id: '2', name: 'Sage (เขียวมิ้นต์)', hex: '#33b679', badgeBg: 'bg-emerald-100 text-emerald-900 border-emerald-200' },
  { id: '3', name: 'Grape (ม่วงเข้ม)', hex: '#8e24aa', badgeBg: 'bg-purple-100 text-purple-900 border-purple-200' },
  { id: '4', name: 'Flamingo (ชมพูพีช)', hex: '#e67c73', badgeBg: 'bg-rose-100 text-rose-900 border-rose-200' },
  { id: '5', name: 'Banana (เหลืองทอง)', hex: '#f6bf26', badgeBg: 'bg-amber-100 text-amber-900 border-amber-200' },
  { id: '6', name: 'Tangerine (ส้มแสด)', hex: '#f4511e', badgeBg: 'bg-orange-100 text-orange-900 border-orange-200' },
  { id: '7', name: 'Peacock (ฟ้าเทอร์ควอยซ์)', hex: '#039be5', badgeBg: 'bg-sky-100 text-sky-900 border-sky-200' },
  { id: '9', name: 'Blueberry (น้ำเงินเข้ม)', hex: '#3f51b5', badgeBg: 'bg-blue-100 text-blue-900 border-blue-200' },
  { id: '10', name: 'Basil (เขียวเข้ม)', hex: '#0b8043', badgeBg: 'bg-green-100 text-green-900 border-green-200' },
  { id: '11', name: 'Tomato (แดงสด)', hex: '#d50000', badgeBg: 'bg-red-100 text-red-900 border-red-200' }
];
