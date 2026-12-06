import { OAUTH_SCOPES, STORAGE_KEYS } from '../config/constants.js';
import { state } from '../state/store.js';
import { safeSetStorage } from './storageService.js';
import { fetchLiveGoogleData } from './classroomApiService.js';
import { showToast } from '../components/Modals.js';

export function initGoogleIdentityClient(onSuccessRender) {
  if (!window.google || !window.google.accounts || !window.google.accounts.oauth2) {
    return false;
  }
  if (!state.clientId || !state.clientId.trim()) {
    return false;
  }
  try {
    state.tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: state.clientId.trim(),
      scope: OAUTH_SCOPES,
      callback: async (tokenResponse) => {
        if (tokenResponse && tokenResponse.access_token) {
          state.accessToken = tokenResponse.access_token;
          state.dataSourceMode = 'live';
          safeSetStorage(STORAGE_KEYS.MODE, 'live');
          showToast('เชื่อมต่อ Google Classroom & Calendar API สำเร็จ!', 'success');
          await fetchLiveGoogleData(onSuccessRender);
        }
      }
    });
    return true;
  } catch (err) {
    showToast('ไม่สามารถเริ่มต้น Google OAuth Client ได้ กรุณาตรวจสอบ Client ID', 'error');
    return false;
  }
}
