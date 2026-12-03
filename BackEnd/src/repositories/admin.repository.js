const Admin = require('../models/Admin');

// Admin adattar (Repository)
const adminRepository = {
  findByName: async (name) => {
    return await Admin.findOne({
      where: { admin_nev: name },
      attributes: { exclude: ['admin_jelszo'] }
    });
  },

  findAuthByName: async (name) => {
    // Csak belepeshez (tartalmazza a jelszo hasht)
    return await Admin.findOne({ where: { admin_nev: name } });
  },

  findById: async (id) => {
    return await Admin.findByPk(id, {
      attributes: { exclude: ['admin_jelszo'] }
    });
  },

  create: async (data) => {
    return await Admin.create(data);
  },

  count: async () => {
    return await Admin.count();
  }
};

module.exports = adminRepository;
