const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/config');
const studentRepository = require('../repositories/student.repository');
const teacherRepository = require('../repositories/teacher.repository');
const adminRepository = require('../repositories/admin.repository');

// Szerepkoronkent a repository es a token oszlop neve
const TOKEN_SOURCES = {
  student: { repository: studentRepository, tokenField: 'diak_token' },
  teacher: { repository: teacherRepository, tokenField: 'tanar_token' },
  admin: { repository: adminRepository, tokenField: 'admin_token' }
};

// Token ellenorzese: alairas, felhasznalo letezese/aktivitasa es a tarolt tokennel valo egyezes
const verifyToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Hianyzo token!' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const { id, role } = decoded;

    const source = TOKEN_SOURCES[role];
    if (!source) {
      return res.status(401).json({ error: 'Ismeretlen szerepkor!' });
    }

    // Felhasznalo betoltese a tarolt tokennel egyutt (jelszo hash nelkul)
    const user = await source.repository.findByIdWithToken(id);
    if (!user) {
      return res.status(401).json({ error: 'Ervenytelen vagy lejart token!' });
    }

    const plainUser = user.get({ plain: true });
    const storedToken = plainUser[source.tokenField];

    // Torolt fiok, nincs tarolt token, vagy nem pontosan a tarolt token jott
    if (plainUser.deleted === 1 || !storedToken || storedToken !== token) {
      return res.status(401).json({ error: 'Ervenytelen vagy lejart token!' });
    }

    // A rawUser nem tartalmazhatja a tokent
    delete plainUser[source.tokenField];

    req.user = { id, role, rawUser: plainUser };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Ervenytelen vagy lejart token!' });
  }
};

// Szerepkor ellenorzo middleware
const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Nincs jogosultsagod a muvelet vegrehajtasahoz!' });
    }
    next();
  };
};

module.exports = {
  verifyToken,
  checkRole
};
