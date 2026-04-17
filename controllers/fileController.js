const fs = require('fs');
const path = require('path');
const { encryptFile, decryptFile } = require('../utils/encryption');

const filesFilePath = path.join(__dirname, '../data/files.json');

const getFilesData = () => {
    if (!fs.existsSync(filesFilePath)) return [];
    const data = fs.readFileSync(filesFilePath);
    return JSON.parse(data);
};

const saveFilesData = (files) => {
    if (!fs.existsSync(path.dirname(filesFilePath))) fs.mkdirSync(path.dirname(filesFilePath), { recursive: true });
    fs.writeFileSync(filesFilePath, JSON.stringify(files, null, 2));
};

const uploadFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const originalPath = req.file.path;
        const encryptedPath = await encryptFile(originalPath);

        const newFile = {
            id: Date.now().toString(),
            originalName: req.file.originalname,
            encryptedFileName: path.basename(encryptedPath),
            uploadedBy: req.user.username,
            userId: req.user.id,
            uploadDate: new Date().toISOString()
        };

        const files = getFilesData();
        files.push(newFile);
        saveFilesData(files);

        res.status(201).json({ message: 'File uploaded and encrypted successfully', file: newFile });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error uploading file' });
    }
};

const getUserFiles = (req, res) => {
    try {
        const files = getFilesData();
        const userFiles = files.filter(f => f.userId === req.user.id);
        res.json(userFiles);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching files' });
    }
};

const downloadFile = async (req, res) => {
    try {
        const fileId = req.params.id;
        const files = getFilesData();
        const fileRecord = files.find(f => f.id === fileId);

        if (!fileRecord) return res.status(404).json({ message: 'File not found' });
        
        // Basic authorization: check if user owns the file
        if (fileRecord.userId !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

        const encryptedFilePath = path.join(__dirname, '../uploads', fileRecord.encryptedFileName);
        
        if (!fs.existsSync(encryptedFilePath)) {
            return res.status(404).json({ message: 'Encrypted file not found on server' });
        }

        const decryptedFilePath = await decryptFile(encryptedFilePath, fileRecord.originalName);

        res.download(decryptedFilePath, fileRecord.originalName, (err) => {
            // Cleanup decrypted file after download
            if (fs.existsSync(decryptedFilePath)) {
                fs.unlinkSync(decryptedFilePath);
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error downloading file' });
    }
};

const deleteFile = async (req, res) => {
    try {
        const fileId = req.params.id;
        const files = getFilesData();
        const fileIndex = files.findIndex(f => f.id === fileId);

        if (fileIndex === -1) return res.status(404).json({ message: 'File not found' });
        
        const fileRecord = files[fileIndex];
        if (fileRecord.userId !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

        const encryptedFilePath = path.join(__dirname, '../uploads', fileRecord.encryptedFileName);
        
        if (fs.existsSync(encryptedFilePath)) {
            fs.unlinkSync(encryptedFilePath);
        }

        files.splice(fileIndex, 1);
        saveFilesData(files);

        res.json({ message: 'File deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error deleting file' });
    }
};

module.exports = { uploadFile, getUserFiles, downloadFile, deleteFile };
