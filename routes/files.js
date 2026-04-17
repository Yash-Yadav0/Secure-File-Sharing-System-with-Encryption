const express = require('express');
const router = express.Router();
const multer = require('multer');
const { uploadFile, getUserFiles, downloadFile, deleteFile } = require('../controllers/fileController');
const { authenticateToken } = require('../middleware/authMiddleware');

const upload = multer({ dest: 'uploads/' });

router.post('/upload', authenticateToken, upload.single('file'), uploadFile);
router.get('/', authenticateToken, getUserFiles);
router.get('/download/:id', authenticateToken, downloadFile);
router.delete('/:id', authenticateToken, deleteFile);

module.exports = router;
