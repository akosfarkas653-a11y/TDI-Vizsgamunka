const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');
const { validateMessage, validateIdParam } = require('../middlewares/validate.middleware');

// Vedett vegpontok diakok es tanarok reszere
router.use(verifyToken, checkRole('student', 'teacher'));

// Uzenet kuldese
router.post('/', validateMessage, messageController.sendMessage);

// Beszelgetesfolyam lekerdezese orahoz
router.get('/lesson/:lessonId', validateIdParam('lessonId'), messageController.getThread);

module.exports = router;
