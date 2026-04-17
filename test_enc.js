const fs = require('fs');
require('dotenv').config();
const { encryptFile, decryptFile } = require('./utils/encryption');

async function run() {
    fs.writeFileSync('test.txt', 'hello world! This is a test file for encryption.');
    try {
        console.log('Starting encryption...');
        const encPath = await encryptFile('test.txt');
        console.log('Encrypted to', encPath);
        
        console.log('Starting decryption...');
        const decPath = await decryptFile(encPath, 'test.txt');
        console.log('Decrypted to', decPath);
        
        const out = fs.readFileSync(decPath, 'utf8');
        console.log('Output:', out);
        
        if (out === 'hello world! This is a test file for encryption.') {
            console.log('SUCCESS: Content matches!');
        } else {
            console.log('ERROR: Content mismatch!');
        }
    } catch(e) {
        console.error('TEST ERROR:', e);
    }
}
run();
