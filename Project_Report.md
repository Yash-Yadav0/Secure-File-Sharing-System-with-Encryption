# Project Report: Secure File Sharing System with Encryption

## 1. Project Overview
**Objective:** To develop a secure file-sharing web application that ensures data confidentiality and integrity during file storage and transmission.
**Purpose:** With increasing threats to digital data, standard file storage is highly vulnerable to unauthorized access and data breaches. This system aims to mitigate these risks by enforcing strong cryptographic encryption on all uploaded files.
**Scope:** The system allows registered users to securely upload files of any format. The files are encrypted instantly upon upload using advanced symmetric encryption algorithms (AES-256) and are securely decrypted only upon an authorized download request by the verified file owner.
**Expected Outcome:** A fully functional, responsive, and aesthetically pleasing web application featuring a secure authentication system, an automated cryptographic storage mechanism, and a clean user dashboard.

---

## 2. Module-Wise Breakdown
The project consists of exactly 3 distinct modules:

### A. Authentication Module
Handles user registration, secure login, and session management. It secures passwords using bcrypt hashing and protects API routes by generating and verifying JSON Web Tokens (JWT), ensuring that only authorized users can access the system.

### B. Encryption & Storage Module
Acts as the core cryptographic engine of the system. Upon file upload, this module generates a random 16-byte Initialization Vector (IV) and uses the AES-256-CBC cipher to stream-encrypt the file before saving it to the server's local storage. The original unencrypted file is permanently deleted from the server memory immediately after the encryption stream finishes.

### C. File Sharing & Retrieval Module
Manages the user interface for file listings and handles authorized download requests. When a user requests a file, this module verifies the user's identity (via JWT), retrieves the encrypted `.enc` file, stream-decrypts it back to its original format on-the-fly, and serves the clean file to the user.

---

## 3. Functionalities
* **Authentication Module:**
  * **User Registration:** Allows new users to create an account. (Example: creating a user 'john_doe' with a securely hashed password).
  * **Secure Login:** Validates user credentials. (Example: generating and returning a 1-hour valid JWT token upon successful authentication).
* **Encryption & Storage Module:**
  * **File Upload:** Handles multipart form data for uploading files of any type. (Example: securely receiving a `document.pdf`).
  * **AES-256 Cipher Execution:** Encrypts the raw file data. (Example: converting the readable `document.pdf` into an unreadable `document.pdf.enc` binary file on the server).
* **File Sharing & Retrieval Module:**
  * **Dynamic Dashboard:** Displays user-specific file metadata. (Example: showing a table with original file names, dynamic file-type icons, upload dates, and AES-256 security badges).
  * **Secure File Download & Decryption:** (Example: Clicking "Decrypt" verifies file ownership, dynamically decrypts the `.enc` file, and saves the perfect original `document.pdf` to the local machine).
  * **File Deletion:** Permanently removes the encrypted file from the server storage and database.

---

## 4. Technologies Used
* **Programming Languages:** JavaScript (ES6+), HTML5, CSS3
* **Runtime Environment:** Node.js
* **Backend Framework:** Express.js
* **Key Libraries & Packages:**
  * `crypto`: Built-in Node module used for AES-256 stream encryption and decryption.
  * `multer`: Middleware for handling `multipart/form-data` file uploads.
  * `jsonwebtoken`: For generating stateless JWT authentication tokens.
  * `bcryptjs`: For cryptographic password hashing.
  * `cors`: To enable secure Cross-Origin Resource Sharing and expose headers.
* **Frontend Assets:** Google Fonts (Inter/Poppins), FontAwesome (Icons), UI-Avatars API.
* **Tools Used:** Visual Studio Code, Postman (API Testing), Git/GitHub (Version Control).

---

## 5. Flow Explanation (Step-by-Step Working)
1. **User Action:** The user registers an account and logs into the web interface.
2. **Authentication:** The Express backend validates the credentials, issues a JWT, and sends it to the frontend. The frontend saves this token in local storage and uses it for all future requests.
3. **Upload Request:** The user selects a file and clicks upload. The frontend sends the file along with the JWT authorization header to the `/api/files/upload` backend route.
4. **Encryption Process:** `multer` temporarily saves the file. The `crypto` module generates an AES-256 cipher, encrypts the file byte-by-byte into the `/uploads` directory, deletes the temporary file, and logs the metadata (original name, uploader ID, date) in the `files.json` database.
5. **Retrieval Process:** The user clicks the "Decrypt" button. The server verifies the JWT and ownership, locates the encrypted `.enc` file, passes it through an AES-256 decipher stream, and initiates a file download prompt in the browser, perfectly restoring the original file.

---

## 6. Conclusion and Future Scope
**Conclusion:** 
The project successfully demonstrates a highly robust approach to data privacy. By combining JWT-based access control with AES-256 stream encryption, the system ensures that user files remain completely inaccessible to unauthorized parties, hackers, or even the server administrators themselves. The modern Dashboard UI provides a premium, seamless experience without compromising on security.

**Future Scope:** 
- Implementing public/private key pairs (RSA) for securely sharing files with *other* registered users on the platform.
- Migrating the JSON-based data storage to a robust NoSQL database like MongoDB for handling larger user bases.
- Integrating Cloud Storage (e.g., AWS S3 bucket) for storing the encrypted files instead of local server storage.
