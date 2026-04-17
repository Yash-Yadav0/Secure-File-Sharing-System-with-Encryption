const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const algorithm = 'aes-256-cbc';
// ENCRYPTION_KEY must be 32 bytes
const key = process.env.ENCRYPTION_KEY || '12345678901234567890123456789012'; 

const encryptFile = (filePath) => {
    return new Promise((resolve, reject) => {
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv(algorithm, Buffer.from(key), iv);
        
        const input = fs.createReadStream(filePath);
        const encryptedFilePath = filePath + '.enc';
        const output = fs.createWriteStream(encryptedFilePath);
        
        // Write the IV at the beginning of the file to use for decryption
        output.write(iv);
        
        input.pipe(cipher).pipe(output);
        
        output.on('finish', () => {
            // Delete the original unencrypted file
            fs.unlinkSync(filePath);
            resolve(encryptedFilePath);
        });
        
        output.on('error', reject);
    });
};

const decryptFile = (encryptedFilePath, originalFilename) => {
    return new Promise((resolve, reject) => {
        const readStream = fs.createReadStream(encryptedFilePath, { start: 0, end: 15 });
        readStream.on('data', (iv) => {
            if (iv.length !== 16) {
                return reject(new Error('Invalid IV length'));
            }
            
            const decipher = crypto.createDecipheriv(algorithm, Buffer.from(key), iv);
            const input = fs.createReadStream(encryptedFilePath, { start: 16 });
            
            const decryptedFilePath = path.join(path.dirname(encryptedFilePath), 'decrypted_' + originalFilename);
            const output = fs.createWriteStream(decryptedFilePath);
            
            input.pipe(decipher).pipe(output);
            
            output.on('finish', () => {
                resolve(decryptedFilePath);
            });
            
            output.on('error', reject);
        });
    });
};

module.exports = { encryptFile, decryptFile };
