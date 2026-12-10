// Keresnaplozo koztes reteg: minden keres utan egy sor a backend terminaljaba
// Csak a metodus, az URL, a statuszkod, az ido es a szerepkor#azonosito kerul kiirasra
// (kerestorzs, fejlecek, token, jelszo es email SOHA)

// Statuszkod szinezese egyszeru ANSI kodokkal
const colorStatus = (status) => {
  let color = '\x1b[0m';
  if (status >= 500) {
    color = '\x1b[31m'; // piros
  } else if (status >= 400) {
    color = '\x1b[33m'; // sarga
  } else if (status >= 300) {
    color = '\x1b[36m'; // cian
  } else if (status >= 200) {
    color = '\x1b[32m'; // zold
  }
  return `${color}${status}\x1b[0m`;
};

const requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const time = new Date().toLocaleTimeString();
    const duration = Date.now() - start;
    let line = `[${time}] ${req.method} ${req.originalUrl} -> ${colorStatus(res.statusCode)} (${duration} ms)`;

    // Bejelentkezett felhasznalo eseten szerepkor es azonosito
    if (req.user && req.user.role) {
      line += ` ${req.user.role}#${req.user.id}`;
    }

    console.log(line);
  });

  next();
};

module.exports = requestLogger;
