const API_URL = '/api';

// State
let token = localStorage.getItem('token');
let currentUser = localStorage.getItem('username');

// Elements
const authSection = document.getElementById('auth-section');
const dashboardSection = document.getElementById('dashboard-section');
const userDisplay = document.getElementById('user-display');
const filesList = document.getElementById('files-list');

// Init
if (token) {
    showDashboard();
}

function showTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
    
    if (tab === 'login') {
        document.querySelector('.tab-btn:nth-child(1)').classList.add('active');
        document.getElementById('login-form').classList.add('active');
    } else {
        document.querySelector('.tab-btn:nth-child(2)').classList.add('active');
        document.getElementById('register-form').classList.add('active');
    }
}

function showDashboard() {
    authSection.style.display = 'none';
    dashboardSection.style.display = 'flex'; // Changed to flex for sidebar layout
    userDisplay.innerText = currentUser;
    document.getElementById('user-avatar').src = `https://ui-avatars.com/api/?name=${currentUser}&background=4F46E5&color=fff&rounded=true`;
    loadFiles();
    loadFiles();
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    token = null;
    currentUser = null;
    dashboardSection.style.display = 'none';
    authSection.style.display = 'block';
}

// Auth Event Listeners
document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('register-username').value;
    const password = document.getElementById('register-password').value;
    const msgEl = document.getElementById('register-message');

    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        
        if (res.ok) {
            msgEl.style.color = 'green';
            msgEl.innerText = 'Registration successful! Please login.';
            setTimeout(() => showTab('login'), 1500);
        } else {
            msgEl.style.color = 'red';
            msgEl.innerText = data.message;
        }
    } catch (err) {
        msgEl.innerText = 'Server error.';
    }
});

document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        
        if (res.ok) {
            token = data.token;
            currentUser = data.username;
            localStorage.setItem('token', token);
            localStorage.setItem('username', currentUser);
            showDashboard();
        } else {
            errorEl.innerText = data.message;
        }
    } catch (err) {
        errorEl.innerText = 'Server error.';
    }
});

document.getElementById('logout-btn').addEventListener('click', logout);

// File Upload
document.getElementById('upload-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fileInput = document.getElementById('file-input');
    const msgEl = document.getElementById('upload-message');
    const uploadBtn = document.getElementById('upload-btn');
    
    if (!fileInput.files[0]) return;

    const formData = new FormData();
    formData.append('file', fileInput.files[0]);

    uploadBtn.disabled = true;
    uploadBtn.innerText = 'Encrypting & Uploading...';

    try {
        const res = await fetch(`${API_URL}/files/upload`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });
        
        if (res.ok) {
            msgEl.style.color = 'green';
            msgEl.innerText = 'File encrypted and uploaded successfully!';
            fileInput.value = '';
            loadFiles();
        } else {
            const data = await res.json();
            msgEl.style.color = 'red';
            msgEl.innerText = data.message || 'Upload failed.';
        }
    } catch (err) {
        msgEl.style.color = 'red';
        msgEl.innerText = 'Network error.';
    } finally {
        uploadBtn.disabled = false;
        uploadBtn.innerText = 'Encrypt & Upload';
        setTimeout(() => msgEl.innerText = '', 3000);
    }
});

// Load Files
async function loadFiles() {
    try {
        const res = await fetch(`${API_URL}/files`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (res.status === 401 || res.status === 403) {
            logout();
            return;
        }

        const files = await res.json();
        filesList.innerHTML = '';
        
        // Update stat count
        document.getElementById('stat-count').innerText = files.length;
        
        if (files.length === 0) {
            filesList.innerHTML = '<tr><td colspan="4" style="text-align: center; color: #6B7280; padding: 30px;">No encrypted files found in vault.</td></tr>';
            return;
        }

        files.forEach(file => {
            const date = new Date(file.uploadDate).toLocaleString();
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong><i class="fa-solid fa-file-shield" style="color: #4F46E5; margin-right: 8px;"></i> ${file.originalName}</strong></td>
                <td style="color: #6B7280;">${date}</td>
                <td><span class="badge"><i class="fa-solid fa-lock"></i> AES-256</span></td>
                <td>
                    <div style="display: flex; gap: 8px;">
                        <button class="action-btn" onclick="downloadFile('${file.id}', '${file.originalName.replace(/'/g, "\\'")}')">
                            <i class="fa-solid fa-download"></i> Decrypt
                        </button>
                        <button class="action-btn danger-action" onclick="deleteFile('${file.id}')">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            filesList.appendChild(tr);
        });
    } catch (err) {
        console.error('Error loading files:', err);
    }
}

// Download File
async function downloadFile(fileId, originalName) {
    try {
        const res = await fetch(`${API_URL}/files/download/${fileId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!res.ok) {
            alert('Failed to download file.');
            return;
        }

        const blob = await res.blob();
        let filename = originalName || 'downloaded_file';

        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

    } catch (err) {
        console.error('Download error:', err);
        alert('Error downloading file.');
    }
}

// Delete File
async function deleteFile(fileId) {
    if (!confirm('Are you sure you want to delete this encrypted file permanently?')) return;
    
    try {
        const res = await fetch(`${API_URL}/files/${fileId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.ok) {
            loadFiles();
        } else {
            alert('Failed to delete file.');
        }
    } catch (err) {
        console.error('Delete error:', err);
        alert('Error deleting file.');
    }
}

// Dark Mode Toggle
const themeToggle = document.getElementById('theme-toggle');
const currentTheme = localStorage.getItem('theme');

if (currentTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
}

themeToggle.addEventListener('click', () => {
    let theme = document.documentElement.getAttribute('data-theme');
    if (theme === 'dark') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
        themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }
});
