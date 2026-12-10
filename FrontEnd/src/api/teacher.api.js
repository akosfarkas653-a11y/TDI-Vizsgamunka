import apiClient from './client';

export const teacherApi = {
  // Új óra meghirdetése { tantargy, ora_TIME }
  createLesson(data) {
    return apiClient.post('/teacher/lessons', data);
  },

  // Tanár saját órái (opcionális szűrőkkel és rendezéssel)
  getLessons(params = {}) {
    return apiClient.get('/teacher/lessons', { params });
  },

  // Foglalt óra jóváhagyása
  approveLesson(lessonId) {
    return apiClient.put(`/teacher/lessons/${lessonId}/approve`);
  },

  // Óra lemondása
  cancelLesson(lessonId) {
    return apiClient.put(`/teacher/lessons/${lessonId}/cancel`);
  },

  // Tanári statisztika lekérdezése
  getStats() {
    return apiClient.get('/teacher/stats');
  },

  // Havi bontású éves statisztika lekérdezése
  getMonthlyStats(year) {
    return apiClient.get('/teacher/stats/monthly', { params: { year } });
  }
};
