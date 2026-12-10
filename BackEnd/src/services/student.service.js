const lessonRepository = require('../repositories/lesson.repository');
const notificationRepository = require('../repositories/notification.repository');
const studentRepository = require('../repositories/student.repository');
const STATUS = require('../config/lessonStatus');

// Idoformazo segedfuggveny az ertesitesekhez
const formatDateTime = (date) => {
  const d = new Date(date);
  return d.toISOString().replace('T', ' ').substring(0, 16);
};

// Szabad orak lekerdezese tanar es tantargy szurokkel
const getFreeLessons = async ({ teacher, subject }) => {
  return await lessonRepository.findFreeLessons({ teacherName: teacher, subject });
};

// Ora lefoglalasa
const bookLesson = async (studentId, lessonId) => {
  const numericStudentId = Number(studentId);
  const numericLessonId = Number(lessonId);

  if (!lessonId || !Number.isInteger(numericLessonId) || numericLessonId <= 0) {
    throw new Error('Az ora azonositoja (lessonId) kotelezo!');
  }

  const lesson = await lessonRepository.findById(numericLessonId);
  if (!lesson) {
    throw new Error('A megadott ora nem talalhato!');
  }

  if (lesson.statusz_id === STATUS.LEMONDVA) {
    throw new Error('Ez az ora le van mondva, nem foglalhato!');
  }

  if (lesson.statusz_id !== STATUS.SZABAD) {
    throw new Error('Ez az ora mar nem szabad, nem foglalhato!');
  }

  if (new Date(lesson.ora_TIME) < new Date()) {
    throw new Error('Ez az ora mar elmult, nem foglalhato!');
  }

  const updatedLesson = await lessonRepository.update(numericLessonId, {
    diak_id: numericStudentId,
    statusz_id: STATUS.FOGLALT
  });

  const student = await studentRepository.findById(numericStudentId);
  const studentName = student ? student.diak_nev : 'Egy diak';
  const timeStr = formatDateTime(lesson.ora_TIME);
  const notifyText = `${studentName} lefoglalta az orat: ${lesson.tantargy} (${timeStr}).`;

  await notificationRepository.create({
    cimzett_tipus: 'teacher',
    cimzett_id: lesson.tanar_id,
    ora_id: lesson.ora_ID,
    szoveg: notifyText,
    olvasott: 0
  });

  return updatedLesson;
};

// Diak sajat orai
const getMyBookings = async (studentId) => {
  return await lessonRepository.findByStudent(Number(studentId));
};

// Foglalas lemondasa a diak reszerol
const cancelBooking = async (studentId, lessonId) => {
  const numericStudentId = Number(studentId);
  const numericLessonId = Number(lessonId);

  if (!lessonId || !Number.isInteger(numericLessonId) || numericLessonId <= 0) {
    throw new Error('Ervenytelen ora azonosito!');
  }

  const lesson = await lessonRepository.findById(numericLessonId);
  if (!lesson) {
    throw new Error('A megadott ora nem talalhato!');
  }

  if (Number(lesson.diak_id) !== numericStudentId) {
    throw new Error('Csak a sajat foglalasodat mondhatod le!');
  }

  if (lesson.statusz_id === STATUS.LEMONDVA) {
    throw new Error('Ez az ora mar le van mondva!');
  }

  if (lesson.statusz_id !== STATUS.FOGLALT && lesson.statusz_id !== STATUS.JOVAHAGYOTT) {
    throw new Error('Csak foglalt vagy jovahagyott ora mondhato le!');
  }

  const updatedLesson = await lessonRepository.update(numericLessonId, {
    diak_id: null,
    statusz_id: STATUS.SZABAD
  });

  const student = await studentRepository.findById(numericStudentId);
  const studentName = student ? student.diak_nev : 'A diak';
  const timeStr = formatDateTime(lesson.ora_TIME);
  const notifyText = `${studentName} lemondta a foglalasat: ${lesson.tantargy} (${timeStr}).`;

  await notificationRepository.create({
    cimzett_tipus: 'teacher',
    cimzett_id: lesson.tanar_id,
    ora_id: lesson.ora_ID,
    szoveg: notifyText,
    olvasott: 0
  });

  return {
    message: 'Foglalas sikeresen lemondva, az ora ujra szabad.',
    lesson: updatedLesson
  };
};

// Diak profil soft delete
const deleteProfile = async (studentId) => {
  const numericStudentId = Number(studentId);
  const student = await studentRepository.findById(numericStudentId);
  if (!student) {
    throw new Error('A diak nem talalhato!');
  }

  const activeLessons = await lessonRepository.findActiveByStudent(numericStudentId);
  const studentName = student.diak_nev;

  for (const lesson of activeLessons) {
    await lessonRepository.update(lesson.ora_ID, {
      diak_id: null,
      statusz_id: STATUS.SZABAD
    });

    const timeStr = formatDateTime(lesson.ora_TIME);
    const notifyText = `${studentName} torolte a profiljat, igy a foglalasa torolve lett: ${lesson.tantargy} (${timeStr}). Az ora felszabadult.`;

    await notificationRepository.create({
      cimzett_tipus: 'teacher',
      cimzett_id: lesson.tanar_id,
      ora_id: lesson.ora_ID,
      szoveg: notifyText,
      olvasott: 0
    });
  }

  await studentRepository.softDelete(numericStudentId);

  return { message: 'A diak profil sikeresen inaktivalva (soft delete), a tokenje ervenytelenitve.' };
};

module.exports = {
  getFreeLessons,
  bookLesson,
  getMyBookings,
  cancelBooking,
  deleteProfile
};

