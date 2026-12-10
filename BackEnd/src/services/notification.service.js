const notificationRepository = require('../repositories/notification.repository');

// Sajat ertesitesek lekerdezese (legujabb elol)
const getMyNotifications = async (role, userId) => {
  return await notificationRepository.findByRecipient(role, Number(userId));
};

// Ertesites olvasottnak jelolese (csak sajat ertesites)
const markAsRead = async (notifId, role, userId) => {
  const numericNotifId = Number(notifId);
  const numericUserId = Number(userId);

  const notif = await notificationRepository.findById(numericNotifId);
  if (!notif) {
    throw new Error('Az ertesites nem talalhato!');
  }

  if (notif.cimzett_tipus !== role || Number(notif.cimzett_id) !== numericUserId) {
    throw new Error('Csak a sajat ertesitesedet jelolheted olvasottnak!');
  }

  await notificationRepository.markAsRead(numericNotifId, role, numericUserId);
  return { message: 'Ertesites sikeresen olvasottnak jelolve.' };
};

module.exports = {
  getMyNotifications,
  markAsRead
};

