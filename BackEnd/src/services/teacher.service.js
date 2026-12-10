const lessonRepository = require('../repositories/lesson.repository');
const notificationRepository = require('../repositories/notification.repository');
const teacherRepository = require('../repositories/teacher.repository');
const STATUS = require('../config/lessonStatus');

// Idoformazo segedfuggveny az ertesitesekhez
const formatDateTime = (date) => {
  const d = new Date(date);
  return d.toISOString().replace('T', ' ').substring(0, 16);
};

// Uj szabad ora meghirdetese
const createLesson = async (teacherId, { tantargy, ora_TIME }) => {
  if (!tantargy || !ora_TIME) {
    throw new Error('A tantargy es az ora idopontja (ora_TIME) kotelezo!');
  }

  const lessonDate = new Date(ora_TIME);
  if (isNaN(lessonDate.getTime())) {
    throw new Error('Ervenytelen datum vagy idopont!');
  }

  if (lessonDate < new Date()) {
    throw new Error('Az ora idopontja nem lehet a multban!');
  }

  const lesson = await lessonRepository.create({
    tanar_id: Number(teacherId),
    diak_id: null,
    tantargy: tantargy.trim(),
    ora_TIME: lessonDate,
    statusz_id: STATUS.SZABAD
  });

  return lesson;
};

// Tanar sajat orainak lekerdezese (szurokkel es rendezessel)
const getLessons = async (teacherId, { student, subject, sort } = {}) => {
  const studentName = typeof student === 'string' ? student.trim() : '';
  const cleanedSubject = typeof subject === 'string' ? subject.trim() : '';
  const normalizedSort = typeof sort === 'string' && sort.trim().toLowerCase() === 'desc' ? 'desc' : 'asc';

  return await lessonRepository.findByTeacher(Number(teacherId), {
    studentName,
    subject: cleanedSubject,
    sort: normalizedSort
  });
};

// Foglalt ora jovahagyasa
const approveLesson = async (teacherId, lessonId) => {
  const numericTeacherId = Number(teacherId);
  const numericLessonId = Number(lessonId);

  if (!lessonId || !Number.isInteger(numericLessonId) || numericLessonId <= 0) {
    throw new Error('Ervenytelen ora azonosito!');
  }

  const lesson = await lessonRepository.findById(numericLessonId);
  if (!lesson) {
    throw new Error('A megadott ora nem talalhato!');
  }

  if (Number(lesson.tanar_id) !== numericTeacherId) {
    throw new Error('Csak a sajat oradat hagyhatod jova!');
  }

  if (lesson.statusz_id === STATUS.LEMONDVA) {
    throw new Error('Lemondott ora nem hagyhato jova!');
  }

  if (lesson.statusz_id === STATUS.JOVAHAGYOTT) {
    throw new Error('Ez az ora mar jova van hagyva!');
  }

  if (lesson.statusz_id !== STATUS.FOGLALT) {
    throw new Error('Csak foglalt allapotu ora hagyhato jova!');
  }

  const updated = await lessonRepository.update(numericLessonId, {
    statusz_id: STATUS.JOVAHAGYOTT
  });

  if (lesson.diak_id) {
    const teacher = await teacherRepository.findById(numericTeacherId);
    const teacherName = teacher ? teacher.tanar_nev : 'A tanar';
    const timeStr = formatDateTime(lesson.ora_TIME);
    const notifyText = `${teacherName} jovahagyta az oradat: ${lesson.tantargy} (${timeStr}).`;

    await notificationRepository.create({
      cimzett_tipus: 'student',
      cimzett_id: lesson.diak_id,
      ora_id: lesson.ora_ID,
      szoveg: notifyText,
      olvasott: 0
    });
  }

  return updated;
};

// Ora lemondasa a tanar reszerol
const cancelLesson = async (teacherId, lessonId) => {
  const numericTeacherId = Number(teacherId);
  const numericLessonId = Number(lessonId);

  if (!lessonId || !Number.isInteger(numericLessonId) || numericLessonId <= 0) {
    throw new Error('Ervenytelen ora azonosito!');
  }

  const lesson = await lessonRepository.findById(numericLessonId);
  if (!lesson) {
    throw new Error('A megadott ora nem talalhato!');
  }

  if (Number(lesson.tanar_id) !== numericTeacherId) {
    throw new Error('Csak a sajat oradat mondhatod le!');
  }

  if (lesson.statusz_id === STATUS.LEMONDVA) {
    throw new Error('Ez az ora mar le van mondva!');
  }

  if (
    lesson.statusz_id !== STATUS.SZABAD &&
    lesson.statusz_id !== STATUS.FOGLALT &&
    lesson.statusz_id !== STATUS.JOVAHAGYOTT
  ) {
    throw new Error('Ez az ora ebben az allapotban nem mondhato le!');
  }

  const updatedLesson = await lessonRepository.update(numericLessonId, {
    statusz_id: STATUS.LEMONDVA
  });

  if (lesson.diak_id) {
    const teacher = await teacherRepository.findById(numericTeacherId);
    const teacherName = teacher ? teacher.tanar_nev : 'A tanar';
    const timeStr = formatDateTime(lesson.ora_TIME);
    const notifyText = `${teacherName} lemondta az orat: ${lesson.tantargy} (${timeStr}).`;

    await notificationRepository.create({
      cimzett_tipus: 'student',
      cimzett_id: lesson.diak_id,
      ora_id: lesson.ora_ID,
      szoveg: notifyText,
      olvasott: 0
    });
  }

  return {
    message: 'Ora sikeresen lemondva.',
    lesson: updatedLesson
  };
};

// Tanari statisztika
const getStats = async (teacherId) => {
  return await lessonRepository.countByStatus(Number(teacherId));
};

// Havi bontasu eves statisztika a tanar orairol
const getMonthlyStats = async (teacherId, year) => {
  const parsedYear =
    year === undefined || year === null || year === ''
      ? new Date().getFullYear()
      : Number(year);

  if (!Number.isInteger(parsedYear) || parsedYear < 1970 || parsedYear > 9999) {
    throw new Error('Ervenytelen evszam!');
  }

  const lessons = await lessonRepository.findByTeacherAndYear(Number(teacherId), parsedYear);

  const months = [];
  for (let m = 1; m <= 12; m++) {
    months.push({ month: m, total: 0, szabad: 0, foglalt: 0, jovahagyott: 0, lemondva: 0 });
  }
  const yearTotal = { total: 0, szabad: 0, foglalt: 0, jovahagyott: 0, lemondva: 0 };

  for (const lesson of lessons) {
    // A honap meghatarozasa a szerver helyi idozojana szerint tortenik
    const monthIndex = new Date(lesson.ora_TIME).getMonth();
    const bucket = months[monthIndex];
    if (!bucket) continue;

    bucket.total += 1;
    yearTotal.total += 1;

    if (lesson.statusz_id === STATUS.SZABAD) {
      bucket.szabad += 1;
      yearTotal.szabad += 1;
    } else if (lesson.statusz_id === STATUS.FOGLALT) {
      bucket.foglalt += 1;
      yearTotal.foglalt += 1;
    } else if (lesson.statusz_id === STATUS.JOVAHAGYOTT) {
      bucket.jovahagyott += 1;
      yearTotal.jovahagyott += 1;
    } else if (lesson.statusz_id === STATUS.LEMONDVA) {
      bucket.lemondva += 1;
      yearTotal.lemondva += 1;
    }
  }

  return {
    year: parsedYear,
    months,
    yearTotal
  };
};

module.exports = {
  createLesson,
  getLessons,
  approveLesson,
  cancelLesson,
  getStats,
  getMonthlyStats
};

