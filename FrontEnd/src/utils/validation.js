// Közös űrlap-ellenőrző függvények (a backend szabályaival megegyezően)

// Név ellenőrzése: 2-100 karakter, csak betűk, szóköz, kötőjel, aposztróf, pont (szám nélkül)
export function validateName(value) {
  const normalized = String(value ?? '').trim().replace(/\s+/g, ' ');

  if (!normalized) {
    return 'A név megadása kötelező.';
  }

  if (normalized.length < 2) {
    return 'A névnek legalább 2 karakter hosszúnak kell lennie.';
  }

  if (normalized.length > 100) {
    return 'A név legfeljebb 100 karakter hosszú lehet.';
  }

  if (!/^[\p{L} .'-]+$/u.test(normalized)) {
    return 'A név csak betűket tartalmazhat (szám nem lehet benne).';
  }

  return '';
}

// E-mail cím ellenőrzése: max 100 karakter, szóköz nélkül, szabványos szerkezet
export function validateEmail(value) {
  const cleaned = String(value ?? '').trim().toLowerCase();

  if (!cleaned) {
    return 'Az e-mail cím megadása kötelező.';
  }

  if (cleaned.length > 100) {
    return 'Az e-mail cím legfeljebb 100 karakter hosszú lehet.';
  }

  if (/\s/.test(cleaned)) {
    return 'Az e-mail cím nem tartalmazhat szóközt.';
  }

  const emailRegex = /^[a-z0-9_%+-]+(?:\.[a-z0-9_%+-]+)*@(?:[a-z0-9-]+\.)+[a-z]{2,}$/;
  if (!emailRegex.test(cleaned)) {
    return 'Érvénytelen e-mail cím formátum.';
  }

  return '';
}

// Jelszó ellenőrzése: nem trimmeljük, 6-72 karakter, legalább egy betű és egy szám
export function validatePassword(value) {
  const password = String(value ?? '');

  if (!password) {
    return 'A jelszó megadása kötelező.';
  }

  if (password.length < 6) {
    return 'A jelszónak legalább 6 karakter hosszúnak kell lennie.';
  }

  if (password.length > 72) {
    return 'A jelszó legfeljebb 72 karakter hosszú lehet.';
  }

  if (!/\p{L}/u.test(password) || !/\d/.test(password)) {
    return 'A jelszónak tartalmaznia kell legalább egy betűt és egy számot.';
  }

  return '';
}
