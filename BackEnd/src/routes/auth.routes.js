const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { validateRegister, validateLogin } = require('../middlewares/validate.middleware');

// Diak regisztracio
router.post('/register', validateRegister, authController.register);

// Bejelentkezes (diak, tanar, admin)
router.post('/login', validateLogin, authController.login);

module.exports = router;
