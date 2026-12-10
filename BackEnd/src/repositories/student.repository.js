const Student = require('../models/Student');

// Diak adattar (Repository)
const studentRepository = {
  findById: async (id) => {
    return await Student.findByPk(id, {
      attributes: { exclude: ['diak_jelszo', 'diak_token'] }
    });
  },

  findByIdWithToken: async (id) => {
    return await Student.findByPk(id, {
      attributes: { exclude: ['diak_jelszo'] }
    });
  },

  findByEmail: async (email) => {
    // Visszaadja a sort torolt allapotban is jelszo hash es token nelkul; a service vizsgalja a flaget
    return await Student.findOne({
      where: { diak_email: email },
      attributes: { exclude: ['diak_jelszo', 'diak_token'] }
    });
  },

  findAuthByEmail: async (email) => {
    // Csak belepeshez (tartalmazza a jelszo hasht, token nelkul)
    return await Student.findOne({
      where: { diak_email: email },
      attributes: { exclude: ['diak_token'] }
    });
  },

  findAll: async () => {
    return await Student.findAll({
      attributes: { exclude: ['diak_jelszo', 'diak_token'] },
      order: [['diak_ID', 'ASC']]
    });
  },

  findAllActive: async () => {
    return await Student.findAll({
      where: { deleted: 0 },
      attributes: { exclude: ['diak_jelszo', 'diak_token'] },
      order: [['diak_ID', 'ASC']]
    });
  },

  create: async (data) => {
    return await Student.create(data);
  },

  bulkCreate: async (data, options = {}) => {
    return await Student.bulkCreate(data, options);
  },

  count: async () => {
    return await Student.count();
  },

  countActive: async () => {
    return await Student.count({ where: { deleted: 0 } });
  },

  countDeleted: async () => {
    return await Student.count({ where: { deleted: 1 } });
  },

  saveToken: async (id, token) => {
    return await Student.update({ diak_token: token }, { where: { diak_ID: id } });
  },

  clearToken: async (id) => {
    return await Student.update({ diak_token: null }, { where: { diak_ID: id } });
  },

  softDelete: async (id) => {
    return await Student.update({ deleted: 1, diak_token: null }, { where: { diak_ID: id } });
  }
};

module.exports = studentRepository;
