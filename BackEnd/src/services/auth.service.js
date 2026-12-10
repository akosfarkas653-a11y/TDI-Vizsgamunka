const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/config');
const studentRepository = require('../repositories/student.repository');
const teacherRepository = require('../repositories/teacher.repository');
const adminRepository = require('../repositories/admin.repository');

const SALT_ROUNDS = 10;

// Kozos bemeneti ellenorzo szabalyok
const NAME_REGEX = /^[\p{L} '.-]+$/u;
const EMAIL_REGEX = /^[a-z0-9_%+-](?:\.?[a-z0-9_%+-])*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;

// Segedfuggveny: Regisztracios / felhasznalo letrehozasi adatok ellenorzese es normalizalasa
const validateCreateUserInput = ({ nev, email, jelszo } = {}) => {
  if (!nev || !email || !jelszo) {
    throw new Error('Minden mezo kitoltese kotelezo (nev, email, jelszo)!');
  }

  if (typeof nev !== 'string') {
    throw new Error('A nev csak szoveg lehet!');
  }
  const normalizedName = nev.trim().replace(/\s+/g, ' ');
  if (!normalizedName) {
    throw new Error('Minden mezo kitoltese kotelezo (nev, email, jelszo)!');
  }
  if (normalizedName.length < 2 || normalizedName.length > 100) {
    throw new Error('A nev hossza 2 es 100 karakter kozott lehet!');
  }
  if (!NAME_REGEX.test(normalizedName)) {
    throw new Error('A nev csak betuket, szokozt, kotojelet, aposztrofot es pontot tartalmazhat!');
  }

  if (typeof email !== 'string') {
    throw new Error('Ervenytelen email formatum!');
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) {
    throw new Error('Minden mezo kitoltese kotelezo (nev, email, jelszo)!');
  }
  if (normalizedEmail.length > 100 || !EMAIL_REGEX.test(normalizedEmail)) {
    throw new Error('Ervenytelen email formatum!');
  }

  if (typeof jelszo !== 'string') {
    throw new Error('A jelszo csak szoveg lehet!');
  }
  if (jelszo.length < 6) {
    throw new Error('A jelszonak legalabb 6 karakter hosszunak kell lennie!');
  }
  if (jelszo.length > 72) {
    throw new Error('A jelszo legfeljebb 72 karakter hosszu lehet!');
  }
  if (!/\p{L}/u.test(jelszo) || !/\d/.test(jelszo)) {
    throw new Error('A jelszonak tartalmaznia kell legalabb egy betut es egy szamot!');
  }

  return {
    nev: normalizedName,
    email: normalizedEmail,
    jelszo
  };
};

// Segedfuggveny: Email egyediseg ellenorzese mindket felhasznaloi tablaban
const checkEmailUnique = async (email) => {
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const existingStudent = await studentRepository.findByEmail(normalizedEmail);
  if (existingStudent) {
    throw new Error('Ez az email cim mar regisztralva van!');
  }
  const existingTeacher = await teacherRepository.findByEmail(normalizedEmail);
  if (existingTeacher) {
    throw new Error('Ez az email cim mar regisztralva van!');
  }
};

// Diak regisztracio (mindig diakot hoz letre)
const register = async (input = {}) => {
  const { nev, email, jelszo } = validateCreateUserInput(input);

  // Email egyediseg ellenorzese mindket tablaban (torolt fiok is foglaltnak szamit)
  await checkEmailUnique(email);

  const hashedPassword = await bcrypt.hash(jelszo, SALT_ROUNDS);

  const student = await studentRepository.create({
    diak_nev: nev,
    diak_email: email,
    diak_jelszo: hashedPassword,
    deleted: 0
  });

  return {
    id: student.diak_ID,
    nev: student.diak_nev,
    email: student.diak_email,
    role: 'student'
  };
};

// Bejelentkezes (egyetlen bejelentkezo urlap)
const login = async ({ email, jelszo } = {}) => {
  if (typeof email !== 'string' || typeof jelszo !== 'string') {
    throw new Error('Hibas belepesi adatok');
  }

  const identifier = email.trim();
  if (!identifier || jelszo.length === 0) {
    throw new Error('Hibas belepesi adatok');
  }

  let foundUser = null;
  let role = null;
  let userId = null;
  let userName = null;
  let userEmail = null;
  let storedHash = null;

  if (identifier.includes('@')) {
    const normalizedEmail = identifier.toLowerCase();
    // Diak vagy tanar keresese
    const student = await studentRepository.findAuthByEmail(normalizedEmail);
    if (student) {
      if (student.deleted === 1) {
        throw new Error('Hibas belepesi adatok');
      }
      foundUser = student;
      role = 'student';
      userId = student.diak_ID;
      userName = student.diak_nev;
      userEmail = student.diak_email;
      storedHash = student.diak_jelszo;
    } else {
      const teacher = await teacherRepository.findAuthByEmail(normalizedEmail);
      if (teacher) {
        if (teacher.deleted === 1) {
          throw new Error('Hibas belepesi adatok');
        }
        foundUser = teacher;
        role = 'teacher';
        userId = teacher.tanar_ID;
        userName = teacher.tanar_nev;
        userEmail = teacher.tanar_email;
        storedHash = teacher.tanar_jelszo;
      }
    }
  } else {
    // Admin keresese nev alapjan
    const admin = await adminRepository.findAuthByName(identifier);
    if (admin) {
      foundUser = admin;
      role = 'admin';
      userId = admin.admin_ID;
      userName = admin.admin_nev;
      userEmail = null;
      storedHash = admin.admin_jelszo;
    }
  }

  if (!foundUser || !storedHash) {
    throw new Error('Hibas belepesi adatok');
  }

  const passwordMatch = await bcrypt.compare(jelszo, storedHash);
  if (!passwordMatch) {
    throw new Error('Hibas belepesi adatok');
  }

  const token = jwt.sign({ id: userId, role }, JWT_SECRET, { expiresIn: '1h' });

  // Belepesi token mentese az adatbazisba (egyszerre egy aktiv bejelentkezes)
  if (role === 'student') {
    await studentRepository.saveToken(userId, token);
  } else if (role === 'teacher') {
    await teacherRepository.saveToken(userId, token);
  } else if (role === 'admin') {
    await adminRepository.saveToken(userId, token);
  }

  return {
    token,
    user: {
      id: userId,
      nev: userName,
      email: userEmail,
      role
    }
  };
};

// Kijelentkezes (tarolt token torlese)
const logout = async (role, userId) => {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    throw new Error('Ervenytelen felhasznalo azonosito!');
  }

  if (role === 'student') {
    await studentRepository.clearToken(numericUserId);
  } else if (role === 'teacher') {
    await teacherRepository.clearToken(numericUserId);
  } else if (role === 'admin') {
    await adminRepository.clearToken(numericUserId);
  } else {
    throw new Error('Ismeretlen szerepkor!');
  }

  return { message: 'Sikeres kijelentkezes.' };
};

module.exports = {
  validateCreateUserInput,
  checkEmailUnique,
  register,
  login,
  logout
};
