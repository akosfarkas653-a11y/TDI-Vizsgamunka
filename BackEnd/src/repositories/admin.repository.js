const Admin = require('../models/Admin');

// Admin adattar (Repository)
const adminRepository = {
  findByName: async (name) => {
    return await Admin.findOne({
      where: { admin_nev: name },
      attributes: { exclude: ['admin_jelszo', 'admin_token'] }
    });
  },

  findAuthByName: async (name) => {
    // Csak belepeshez (tartalmazza a jelszo hasht, token nelkul)
    return await Admin.findOne({
      where: { admin_nev: name },
      attributes: { exclude: ['admin_token'] }
    });
  },

  findById: async (id) => {
    return await Admin.findByPk(id, {
      attributes: { exclude: ['admin_jelszo', 'admin_token'] }
    });
  },

  findByIdWithToken: async (id) => {
    return await Admin.findByPk(id, {
      attributes: { exclude: ['admin_jelszo'] }
    });
  },

  saveToken: async (id, token) => {
    return await Admin.update({ admin_token: token }, { where: { admin_ID: id } });
  },

  clearToken: async (id) => {
    return await Admin.update({ admin_token: null }, { where: { admin_ID: id } });
  },

  create: async (data) => {
    return await Admin.create(data);
  },

  count: async () => {
    return await Admin.count();
  }
};

module.exports = adminRepository;
