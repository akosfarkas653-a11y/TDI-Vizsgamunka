const { Op } = require('sequelize');
const { Lesson, LessonStatus, Teacher, Student } = require('../models');
const STATUS = require('../config/lessonStatus');

// Orak adattar (Repository)
const lessonRepository = {
  create: async (data) => {
    return await Lesson.create(data);
  },

  bulkCreate: async (data, options = {}) => {
    return await Lesson.bulkCreate(data, options);
  },

  count: async () => {
    return await Lesson.count();
  },

  findById: async (id) => {
    return await Lesson.findByPk(id, {
      include: [
        { model: Teacher, attributes: ['tanar_ID', 'tanar_nev', 'tanar_email', 'deleted'] },
        { model: Student, attributes: ['diak_ID', 'diak_nev', 'diak_email', 'deleted'] },
        { model: LessonStatus, as: 'statusz', attributes: ['statusz_ID', 'statusz_nev'] }
      ]
    });
  },

  update: async (id, fields) => {
    await Lesson.update(fields, { where: { ora_ID: id } });
    return await lessonRepository.findById(id);
  },

  // Szabad orak keresese (tanar es tantargy szurokkel)
  findFreeLessons: async ({ teacherName, subject } = {}) => {
    const where = {
      statusz_id: STATUS.SZABAD,
      ora_TIME: { [Op.gt]: new Date() }
    };
    if (subject) {
      where.tantargy = { [Op.like]: `%${subject}%` };
    }

    const teacherWhere = { deleted: 0 };
    if (teacherName) {
      teacherWhere.tanar_nev = { [Op.like]: `%${teacherName}%` };
    }

    return await Lesson.findAll({
      where,
      include: [
        {
          model: Teacher,
          where: teacherWhere,
          attributes: ['tanar_ID', 'tanar_nev', 'tanar_email']
        },
        {
          model: LessonStatus,
          as: 'statusz',
          attributes: ['statusz_ID', 'statusz_nev']
        }
      ],
      order: [['ora_TIME', 'ASC']]
    });
  },

  // Szabad orak szuroi (tantargyak es tanarok)
  findFreeFilters: async () => {
    const lessons = await Lesson.findAll({
      where: {
        statusz_id: STATUS.SZABAD,
        ora_TIME: { [Op.gt]: new Date() }
      },
      include: [
        {
          model: Teacher,
          where: { deleted: 0 },
          attributes: ['tanar_nev']
        }
      ],
      attributes: ['tantargy']
    });

    const subjects = [...new Set(lessons.map((l) => l.tantargy).filter(Boolean))];
    const teachers = [...new Set(lessons.map((l) => (l.Teacher ? l.Teacher.tanar_nev : null)).filter(Boolean))];

    return { subjects, teachers };
  },

  // Tanar sajat orai (szurokkel es rendezessel)
  findByTeacher: async (tanarId, { studentName, subject, sort } = {}) => {
    const where = { tanar_id: Number(tanarId) };
    if (subject) {
      where.tantargy = { [Op.like]: `%${subject}%` };
    }

    const studentInclude = {
      model: Student,
      attributes: ['diak_ID', 'diak_nev', 'diak_email']
    };
    if (studentName) {
      studentInclude.where = { diak_nev: { [Op.like]: `%${studentName}%` } };
      studentInclude.required = true;
    }

    const sortDir = String(sort).toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    return await Lesson.findAll({
      where,
      include: [
        studentInclude,
        {
          model: LessonStatus,
          as: 'statusz',
          attributes: ['statusz_ID', 'statusz_nev']
        }
      ],
      order: [
        ['ora_TIME', sortDir],
        ['ora_ID', sortDir]
      ]
    });
  },

  // Tanar orai egy adott evre (havi statisztikahoz)
  findByTeacherAndYear: async (tanarId, year) => {
    // A helyi idozona szerinti ev eleje es kovetkezo ev eleje
    const start = new Date(year, 0, 1, 0, 0, 0, 0);
    const end = new Date(year + 1, 0, 1, 0, 0, 0, 0);

    return await Lesson.findAll({
      where: {
        tanar_id: Number(tanarId),
        ora_TIME: {
          [Op.gte]: start,
          [Op.lt]: end
        }
      },
      attributes: ['ora_TIME', 'statusz_id'],
      order: [['ora_TIME', 'ASC']]
    });
  },

  // Diak sajat orai
  findByStudent: async (diakId) => {
    return await Lesson.findAll({
      where: { diak_id: diakId },
      include: [
        {
          model: Teacher,
          attributes: ['tanar_ID', 'tanar_nev', 'tanar_email']
        },
        {
          model: LessonStatus,
          as: 'statusz',
          attributes: ['statusz_ID', 'statusz_nev']
        }
      ],
      order: [['ora_TIME', 'ASC']]
    });
  },

  // Osszes foglalt ora (admin szamara: FOGLALT es JOVAHAGYOTT)
  findAllBooked: async () => {
    return await Lesson.findAll({
      where: {
        statusz_id: { [Op.in]: [STATUS.FOGLALT, STATUS.JOVAHAGYOTT] }
      },
      include: [
        {
          model: Teacher,
          attributes: ['tanar_ID', 'tanar_nev', 'tanar_email']
        },
        {
          model: Student,
          attributes: ['diak_ID', 'diak_nev', 'diak_email']
        },
        {
          model: LessonStatus,
          as: 'statusz',
          attributes: ['statusz_ID', 'statusz_nev']
        }
      ],
      order: [['ora_TIME', 'ASC']]
    });
  },

  // Statuszok szerinti statisztika tanarra
  countByStatus: async (tanarId) => {
    const total = await Lesson.count({ where: { tanar_id: tanarId } });
    const szabad = await Lesson.count({ where: { tanar_id: tanarId, statusz_id: STATUS.SZABAD } });
    const foglalt = await Lesson.count({ where: { tanar_id: tanarId, statusz_id: STATUS.FOGLALT } });
    const jovahagyott = await Lesson.count({ where: { tanar_id: tanarId, statusz_id: STATUS.JOVAHAGYOTT } });
    const lemondva = await Lesson.count({ where: { tanar_id: tanarId, statusz_id: STATUS.LEMONDVA } });

    return { total, szabad, foglalt, jovahagyott, lemondva };
  },

  // Statuszok szerinti statisztika diakra
  countByStudentStatus: async (diakId) => {
    const total = await Lesson.count({ where: { diak_id: diakId } });
    const foglalt = await Lesson.count({ where: { diak_id: diakId, statusz_id: STATUS.FOGLALT } });
    const jovahagyott = await Lesson.count({ where: { diak_id: diakId, statusz_id: STATUS.JOVAHAGYOTT } });
    const lemondva = await Lesson.count({ where: { diak_id: diakId, statusz_id: STATUS.LEMONDVA } });

    return { total, foglalt, jovahagyott, lemondva };
  },

  // Rendszerszintu statisztika az osszes ora statusza szerint
  countAllByStatus: async () => {
    const total = await Lesson.count();
    const szabad = await Lesson.count({ where: { statusz_id: STATUS.SZABAD } });
    const foglalt = await Lesson.count({ where: { statusz_id: STATUS.FOGLALT } });
    const jovahagyott = await Lesson.count({ where: { statusz_id: STATUS.JOVAHAGYOTT } });
    const lemondva = await Lesson.count({ where: { statusz_id: STATUS.LEMONDVA } });

    return { total, szabad, foglalt, jovahagyott, lemondva };
  },

  // Diak aktiv orai (FOGLALT vagy JOVAHAGYOTT)
  findActiveByStudent: async (diakId) => {
    return await Lesson.findAll({
      where: {
        diak_id: diakId,
        statusz_id: { [Op.in]: [STATUS.FOGLALT, STATUS.JOVAHAGYOTT] }
      },
      include: [
        { model: Teacher, attributes: ['tanar_ID', 'tanar_nev', 'tanar_email'] },
        { model: LessonStatus, as: 'statusz', attributes: ['statusz_ID', 'statusz_nev'] }
      ]
    });
  },

  // Tanar aktiv orai (SZABAD, FOGLALT vagy JOVAHAGYOTT)
  findActiveByTeacher: async (tanarId) => {
    return await Lesson.findAll({
      where: {
        tanar_id: tanarId,
        statusz_id: { [Op.in]: [STATUS.SZABAD, STATUS.FOGLALT, STATUS.JOVAHAGYOTT] }
      },
      include: [
        { model: Student, attributes: ['diak_ID', 'diak_nev', 'diak_email'] },
        { model: LessonStatus, as: 'statusz', attributes: ['statusz_ID', 'statusz_nev'] }
      ]
    });
  }
};

module.exports = lessonRepository;
