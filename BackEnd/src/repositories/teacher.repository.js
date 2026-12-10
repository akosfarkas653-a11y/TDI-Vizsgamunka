const Teacher = require('../models/Teacher');

// Tanar adattar (Repository)
const teacherRepository = {
  findById: async (id) => {
    return await Teacher.findByPk(id, {
      attributes: { exclude: ['tanar_jelszo', 'tanar_token'] }
    });
  },

  findByIdWithToken: async (id) => {
    return await Teacher.findByPk(id, {
      attributes: { exclude: ['tanar_jelszo'] }
    });
  },

  findByEmail: async (email) => {
    // Visszaadja a sort torolt allapotban is jelszo hash es token nelkul; a service vizsgalja a flaget
    return await Teacher.findOne({
      where: { tanar_email: email },
      attributes: { exclude: ['tanar_jelszo', 'tanar_token'] }
    });
  },

  findAuthByEmail: async (email) => {
    // Csak belepeshez (tartalmazza a jelszo hasht, token nelkul)
    return await Teacher.findOne({
      where: { tanar_email: email },
      attributes: { exclude: ['tanar_token'] }
    });
  },

  findAll: async () => {
    return await Teacher.findAll({
      attributes: { exclude: ['tanar_jelszo', 'tanar_token'] },
      order: [['tanar_ID', 'ASC']]
    });
  },

  findAllActive: async () => {
    return await Teacher.findAll({
      where: { deleted: 0 },
      attributes: { exclude: ['tanar_jelszo', 'tanar_token'] },
      order: [['tanar_ID', 'ASC']]
    });
  },

  create: async (data) => {
    return await Teacher.create(data);
  },

  bulkCreate: async (data, options = {}) => {
    return await Teacher.bulkCreate(data, options);
  },

  count: async () => {
    return await Teacher.count();
  },

  countActive: async () => {
    return await Teacher.count({ where: { deleted: 0 } });
  },

  countDeleted: async () => {
    return await Teacher.count({ where: { deleted: 1 } });
  },

  saveToken: async (id, token) => {
    return await Teacher.update({ tanar_token: token }, { where: { tanar_ID: id } });
  },

  clearToken: async (id) => {
    return await Teacher.update({ tanar_token: null }, { where: { tanar_ID: id } });
  },

  softDelete: async (id) => {
    return await Teacher.update({ deleted: 1, tanar_token: null }, { where: { tanar_ID: id } });
  }
};

module.exports = teacherRepository;
