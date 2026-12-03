const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');
const { validateCreateTeacher, validateIdParam } = require('../middlewares/validate.middleware');

// Minden admin vegpont vedett (token + admin szerepkor)
router.use(verifyToken, checkRole('admin'));

// Tanar fiok letrehozasa
router.post('/teachers', validateCreateTeacher, adminController.createTeacher);

// Tanarok es diakok listazasa
router.get('/teachers', adminController.getTeachers);
router.get('/students', adminController.getStudents);

// Foglalt orak listazasa
router.get('/lessons', adminController.getLessons);

// Rendszerszintu statisztikak lekerdezese
router.get('/stats', adminController.getStats);

// Reszletes statisztika es orak egy tanarra vagy diakra
router.get('/teachers/:id/overview', validateIdParam('id'), adminController.getTeacherOverview);
router.get('/students/:id/overview', validateIdParam('id'), adminController.getStudentOverview);

// Felhasznalok inaktivalasa (soft delete)
router.delete('/teachers/:id', validateIdParam('id'), adminController.deleteTeacher);
router.delete('/students/:id', validateIdParam('id'), adminController.deleteStudent);

module.exports = router;
