const Student = require('../models/Student');

// Diak adattar (Repository)
const studentRepository = {
  findById: async (id) => {
    return await Student.findByPk(id, {
      attributes: { exclude: ['diak_jelszo'] }
    });
  },

  findByEmail: async (email) => {
    // Visszaadja a sort torolt allapotban is jelszo hash nelkul; a service vizsgalja a flaget
    return await Student.findOne({
      where: { diak_email: email },
      attributes: { exclude: ['diak_jelszo'] }
    });
  },

  findAuthByEmail: async (email) => {
    // Csak belepeshez (tartalmazza a jelszo hasht)
    return await Student.findOne({ where: { diak_email: email } });
  },

  findAll: async () => {
    return await Student.findAll({
      attributes: { exclude: ['diak_jelszo'] },
      order: [['diak_ID', 'ASC']]
    });
  },

  findAllActive: async () => {
    return await Student.findAll({
      where: { deleted: 0 },
      attributes: { exclude: ['diak_jelszo'] },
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

  softDelete: async (id) => {
    return await Student.update({ deleted: 1 }, { where: { diak_ID: id } });
  }
};

module.exports = studentRepository;
