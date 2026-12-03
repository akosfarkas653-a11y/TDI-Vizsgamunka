// Kozos bemeneti validacios koztes retegek (Middleware)

// Segedfuggveny: pozitiv egesz szam ellenorzese
const parsePositiveInt = (value) => {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!/^[1-9]\d*$/.test(trimmed)) {
      return null;
    }
    const num = Number(trimmed);
    return Number.isSafeInteger(num) && num > 0 ? num : null;
  }
  return null;
};

// Segedfuggveny: nev ellenorzese es tisztitasa
const validateAndCleanName = (nev) => {
  if (typeof nev !== 'string') {
    return { error: 'A nev megadasa kotelezo!' };
  }
  const cleaned = nev.trim().replace(/\s+/g, ' ');
  if (cleaned.length < 2 || cleaned.length > 100) {
    return { error: 'A nev hossza 2 es 100 karakter kozott lehet!' };
  }
  if (!/^[\p{L} .'-]+$/u.test(cleaned)) {
    return { error: 'A nev csak betuket, szokozt, kotojelet, aposztrofot es pontot tartalmazhat!' };
  }
  return { value: cleaned };
};

// Segedfuggveny: email ellenorzese es tisztitasa
const validateAndCleanEmail = (email) => {
  if (typeof email !== 'string') {
    return { error: 'Az email cim megadasa kotelezo!' };
  }
  const cleaned = email.trim().toLowerCase();
  if (cleaned.length === 0) {
    return { error: 'Az email cim megadasa kotelezo!' };
  }
  if (cleaned.length > 100) {
    return { error: 'Az email cim legfeljebb 100 karakter hosszu lehet!' };
  }
  if (/\s/.test(cleaned)) {
    return { error: 'Az email cim nem tartalmazhat szokozt!' };
  }
  const emailRegex = /^[a-z0-9_%+-]+(?:\.[a-z0-9_%+-]+)*@(?:[a-z0-9-]+\.)+[a-z]{2,}$/;
  if (!emailRegex.test(cleaned)) {
    return { error: 'Ervenytelen email formatum!' };
  }
  return { value: cleaned };
};

// Segedfuggveny: uj jelszo ellenorzese (regisztracio es tanar letrehozasa)
const validateNewPassword = (jelszo) => {
  if (typeof jelszo !== 'string' || jelszo.length === 0) {
    return { error: 'A jelszo megadasa kotelezo!' };
  }
  if (jelszo.length < 6 || jelszo.length > 72) {
    return { error: 'A jelszo hossza 6 es 72 karakter kozott lehet!' };
  }
  if (!/\p{L}/u.test(jelszo) || !/\d/.test(jelszo)) {
    return { error: 'A jelszonak tartalmaznia kell legalabb egy betut es egy szamot!' };
  }
  return { value: jelszo };
};

// Diak regisztracio validalasa
const validateRegister = (req, res, next) => {
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({ error: 'Hianyzo keres torzs!' });
  }

  const nameCheck = validateAndCleanName(req.body.nev);
  if (nameCheck.error) {
    return res.status(400).json({ error: nameCheck.error });
  }

  const emailCheck = validateAndCleanEmail(req.body.email);
  if (emailCheck.error) {
    return res.status(400).json({ error: emailCheck.error });
  }

  const passCheck = validateNewPassword(req.body.jelszo);
  if (passCheck.error) {
    return res.status(400).json({ error: passCheck.error });
  }

  req.body.nev = nameCheck.value;
  req.body.email = emailCheck.value;
  next();
};

// Bejelentkezes validalasa (email vagy admin nev)
const validateLogin = (req, res, next) => {
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({ error: 'Hianyzo keres torzs!' });
  }

  const { email, jelszo } = req.body;

  if (typeof email !== 'string' || email.trim().length === 0) {
    return res.status(400).json({ error: 'Az email cim vagy felhasznalonev megadasa kotelezo!' });
  }

  const trimmedEmail = email.trim();
  req.body.email = trimmedEmail.includes('@') ? trimmedEmail.toLowerCase() : trimmedEmail;

  if (typeof jelszo !== 'string' || jelszo.length === 0) {
    return res.status(400).json({ error: 'A jelszo megadasa kotelezo!' });
  }
  if (jelszo.length > 72) {
    return res.status(400).json({ error: 'A jelszo legfeljebb 72 karakter hosszu lehet!' });
  }

  next();
};

// Tanar letrehozasanak validalasa (admin)
const validateCreateTeacher = (req, res, next) => {
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({ error: 'Hianyzo keres torzs!' });
  }

  const nameCheck = validateAndCleanName(req.body.nev);
  if (nameCheck.error) {
    return res.status(400).json({ error: nameCheck.error });
  }

  const emailCheck = validateAndCleanEmail(req.body.email);
  if (emailCheck.error) {
    return res.status(400).json({ error: emailCheck.error });
  }

  const passCheck = validateNewPassword(req.body.jelszo);
  if (passCheck.error) {
    return res.status(400).json({ error: passCheck.error });
  }

  req.body.nev = nameCheck.value;
  req.body.email = emailCheck.value;
  next();
};

// Uj ora letrehozasanak validalasa (tanar)
const validateCreateLesson = (req, res, next) => {
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({ error: 'Hianyzo keres torzs!' });
  }

  const { tantargy, ora_TIME } = req.body;

  if (typeof tantargy !== 'string') {
    return res.status(400).json({ error: 'A tantargy megadasa kotelezo!' });
  }
  const cleanedSubject = tantargy.trim();
  if (cleanedSubject.length < 2 || cleanedSubject.length > 60) {
    return res.status(400).json({ error: 'A tantargy hossza 2 es 60 karakter kozott lehet!' });
  }
  if (!/^[\p{L}0-9 .,'+\-/()]+$/u.test(cleanedSubject)) {
    return res.status(400).json({ error: 'A tantargy nem megengedett karaktert tartalmaz!' });
  }

  if (ora_TIME === undefined || ora_TIME === null || (typeof ora_TIME === 'string' && ora_TIME.trim().length === 0)) {
    return res.status(400).json({ error: 'Az ora idopontjanak (ora_TIME) megadasa kotelezo!' });
  }
  const parsedDate = new Date(ora_TIME);
  if (isNaN(parsedDate.getTime())) {
    return res.status(400).json({ error: 'Ervenytelen datum vagy idopont!' });
  }

  req.body.tantargy = cleanedSubject;
  next();
};

// Ora azonosito ellenorzese a keres torzseben (foglalas)
const validateLessonIdBody = (req, res, next) => {
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({ error: 'Hianyzo keres torzs!' });
  }

  const parsedId = parsePositiveInt(req.body.lessonId);
  if (!parsedId) {
    return res.status(400).json({ error: 'Ervenytelen ora azonosito (lessonId)!' });
  }

  req.body.lessonId = parsedId;
  next();
};

// URL parameter azonosito ellenorzo gyarto
const validateIdParam = (paramName) => {
  return (req, res, next) => {
    const parsedId = parsePositiveInt(req.params[paramName]);
    if (!parsedId) {
      return res.status(400).json({ error: 'Ervenytelen azonosito!' });
    }
    next();
  };
};

// Uzenet kuldesenek validalasa
const validateMessage = (req, res, next) => {
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({ error: 'Hianyzo keres torzs!' });
  }

  const parsedId = parsePositiveInt(req.body.lessonId);
  if (!parsedId) {
    return res.status(400).json({ error: 'Ervenytelen ora azonosito (lessonId)!' });
  }

  const { szoveg } = req.body;
  if (typeof szoveg !== 'string') {
    return res.status(400).json({ error: 'Az uzenet szovegenek megadasa kotelezo!' });
  }
  const cleanedText = szoveg.trim();
  if (cleanedText.length < 1 || cleanedText.length > 500) {
    return res.status(400).json({ error: 'Az uzenet hossza 1 es 500 karakter kozott lehet!' });
  }

  req.body.lessonId = parsedId;
  req.body.szoveg = cleanedText;
  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateCreateTeacher,
  validateCreateLesson,
  validateLessonIdBody,
  validateIdParam,
  validateMessage
};
