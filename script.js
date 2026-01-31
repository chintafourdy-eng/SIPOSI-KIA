// SIPOSI-KIA - Sistem Informasi Posyandu Kesehatan Ibu dan Anak
// Role-Based Access Control System

console.log('SIPOSI-KIA System Loading...');

// ==================== DATABASE CLASS ====================
class Database {
    constructor() {
        console.log('Initializing Database...');
        this.initDatabase();
    }

    initDatabase() {
        // Users - ALWAYS reset for testing
        const users = [
            { id: 1, username: 'kader', password: 'kader123', role: 'kader', nama: 'Kader Posyandu' },
            { id: 2, username: 'bidan', password: 'bidan123', role: 'bidan' }
        ];
        localStorage.setItem('users', JSON.stringify(users));
        console.log('Users initialized:', users);

        // Initialize other data only if not exists
        if (!localStorage.getItem('balita')) {
            const balita = [
                { 
                    id: 1, 
                    nik: '3201012023001', 
                    no_nik: true,
                    nama_balita: 'Andi Pratama', 
                    tanggal_lahir: '2023-03-15', 
                    jenis_kelamin: 'L', 
                    nama_ibu: 'Siti Aminah',
                    pekerjaan: 'Ibu Rumah Tangga',
                    alamat: 'Jl. Mawar No. 12, RT 02/RW 05',
                    no_wa: '081234567890'
                },
                { 
                    id: 2, 
                    nik: '3201012023002', 
                    no_nik: true,
                    nama_balita: 'Siti Aisyah', 
                    tanggal_lahir: '2023-06-20', 
                    jenis_kelamin: 'P', 
                    nama_ibu: 'Dewi Lestari',
                    pekerjaan: 'Wiraswasta',
                    alamat: 'Jl. Melati No. 8, RT 03/RW 02',
                    no_wa: '081234567891'
                }
            ];
            localStorage.setItem('balita', JSON.stringify(balita));
        }

        if (!localStorage.getItem('ibu_hamil')) {
            const ibuHamil = [
                { 
                    id: 1, 
                    nik: '3201011990001', 
                    no_nik: true,
                    nama_ibu: 'Dewi Lestari', 
                    tanggal_lahir: '1990-05-15',
                    umur: 34, 
                    usia_kehamilan: 20,
                    pekerjaan: 'Guru',
                    alamat: 'Jl. Anggrek No. 15, RT 01/RW 03',
                    no_wa: '081234567892',
                    tanggal_pemeriksaan: '2025-02-05'
                }
            ];
            localStorage.setItem('ibu_hamil', JSON.stringify(ibuHamil));
        }

        if (!localStorage.getItem('penimbangan')) {
            const penimbangan = [
                { id: 1, id_balita: 1, tanggal: '2025-01-15', berat_badan: 12.5, tinggi_badan: 85 },
                { id: 2, id_balita: 2, tanggal: '2025-01-15', berat_badan: 10.8, tinggi_badan: 78 }
            ];
            localStorage.setItem('penimbangan', JSON.stringify(penimbangan));
        }

        if (!localStorage.getItem('imunisasi')) {
            const imunisasi = [
                { id: 1, id_balita: 1, jenis_imunisasi: 'BCG', tanggal: '2025-01-10', status: 'approved' },
                { id: 2, id_balita: 2, jenis_imunisasi: 'Polio 1', tanggal: '2025-01-15', status: 'pending' }
            ];
            localStorage.setItem('imunisasi', JSON.stringify(imunisasi));
        }

        if (!localStorage.getItem('laporan')) {
            const laporan = [
                { id: 1, bulan: 1, tahun: 2025, status_validasi: 'pending', id_user: 1 },
                { id: 2, bulan: 12, tahun: 2024, status_validasi: 'approved', id_user: 1 }
            ];
            localStorage.setItem('laporan', JSON.stringify(laporan));
        }
    }

    get(table) {
        const data = localStorage.getItem(table);
        return data ? JSON.parse(data) : [];
    }

    set(table, data) {
        localStorage.setItem(table, JSON.stringify(data));
    }

    add(table, item) {
        const data = this.get(table);
        const maxId = data.length > 0 ? Math.max(...data.map(d => d.id)) : 0;
        item.id = maxId + 1;
        data.push(item);
        this.set(table, data);
        return item;
    }

    update(table, id, updates) {
        const data = this.get(table);
        const index = data.findIndex(item => item.id === id);
        if (index !== -1) {
            data[index] = { ...data[index], ...updates };
            this.set(table, data);
            return data[index];
        }
        return null;
    }

    delete(table, id) {
        const data = this.get(table);
        const filtered = data.filter(item => item.id !== id);
        this.set(table, filtered);
    }
}

// Initialize Database
const db = new Database();

// Current User Session
let currentUser = null;

// ==================== AUTHENTICATION ====================
function login(username, password) {
    console.log('Login attempt:', { username, password });
    const users = db.get('users');
    console.log('Available users:', users);
    
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        console.log('Login successful:', user);
        currentUser = user;
        sessionStorage.setItem('currentUser', JSON.stringify(user));
        return user;
    }
    
    console.log('Login failed');
    return null;
}

function logout() {
    console.log('Logging out...');
    currentUser = null;
    sessionStorage.removeItem('currentUser');
    showLoginPage();
}

function checkSession() {
    const storedUser = sessionStorage.getItem('currentUser');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        console.log('Session found:', currentUser);
        if (currentUser.role === 'kader') {
            showKaderDashboard();
        } else if (currentUser.role === 'bidan') {
            showBidanDashboard();
        }
    }
}

// ==================== PAGE NAVIGATION ====================
function showLoginPage() {
    console.log('Showing login page...');
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('kaderDashboard').classList.remove('active');
    document.getElementById('bidanDashboard').classList.remove('active');
}

function showKaderDashboard() {
    console.log('Showing Kader dashboard...');
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('kaderDashboard').classList.add('active');
    document.getElementById('bidanDashboard').classList.remove('active');
    
    // Load dashboard data
    loadKaderDashboard();
    loadBalitaData();
    loadIbuHamilData();
    loadPenimbanganData();
    loadImunisasiData();
    loadLaporanData();
}

function showBidanDashboard() {
    console.log('Showing Bidan dashboard...');
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('bidanDashboard').classList.add('active');
    document.getElementById('kaderDashboard').classList.remove('active');
    document.getElementById('bidanUserName').textContent = currentUser.nama;
    
    // Load dashboard data
    loadBidanDashboard();
    loadBidanBalitaData();
    loadBidanIbuHamilData();
    loadBidanValidasiData();
    loadBidanLaporanData();
}

// ==================== UTILITY FUNCTIONS ====================
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('id-ID', options);
}

function formatMonth(month, year) {
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
                   'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return `${months[month - 1]} ${year}`;
}

function showAlert(message, type = 'success') {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} active`;
    alert.textContent = message;
    alert.style.position = 'fixed';
    alert.style.top = '20px';
    alert.style.right = '20px';
    alert.style.zIndex = '10000';
    alert.style.minWidth = '300px';
    document.body.appendChild(alert);
    
    setTimeout(() => {
        alert.classList.remove('active');
        setTimeout(() => alert.remove(), 300);
    }, 3000);
}

function hitungUmur(tanggalLahir) {
    const today = new Date();
    const birthDate = new Date(tanggalLahir);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
}

// ==================== MODAL FUNCTIONS ====================
function showModal(content) {
    const existingModal = document.querySelector('.modal');
    if (existingModal) {
        existingModal.remove();
    }
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            ${content}
        </div>
    `;
    document.body.appendChild(modal);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
}

function closeModal() {
    const modal = document.querySelector('.modal');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 300);
    }
}

// ==================== LOAD KADER DATA ====================
function loadKaderDashboard() {
    const balita = db.get('balita');
    const ibuHamil = db.get('ibu_hamil');
    const penimbangan = db.get('penimbangan');
    const imunisasi = db.get('imunisasi');
    
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();
    
    const penimbanganBulanIni = penimbangan.filter(p => {
        const date = new Date(p.tanggal);
        return date.getMonth() + 1 === currentMonth && date.getFullYear() === currentYear;
    });
    
    const imunisasiBulanIni = imunisasi.filter(i => {
        const date = new Date(i.tanggal);
        return date.getMonth() + 1 === currentMonth && date.getFullYear() === currentYear;
    });
    
    document.getElementById('totalBalita').textContent = balita.length;
    document.getElementById('totalIbuHamil').textContent = ibuHamil.length;
    document.getElementById('totalPenimbangan').textContent = penimbanganBulanIni.length;
    document.getElementById('totalImunisasi').textContent = imunisasiBulanIni.length;
    
    const recentPenimbangan = penimbangan.slice(-5).reverse();
    const tbody = document.getElementById('dashboardPenimbanganList');
    tbody.innerHTML = '';
    
    if (recentPenimbangan.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-state"><div class="empty-state-icon">📭</div><div class="empty-state-text">Belum ada data penimbangan</div></td></tr>';
    } else {
        recentPenimbangan.forEach(p => {
            const balitaData = balita.find(b => b.id === p.id_balita);
            const row = `
                <tr>
                    <td>${formatDate(p.tanggal)}</td>
                    <td>${balitaData ? balitaData.nama_balita : '-'}</td>
                    <td>${p.berat_badan}</td>
                    <td>${p.tinggi_badan}</td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    }
}

function loadBalitaData() {
    const balita = db.get('balita');
    const tbody = document.getElementById('balitaList');
    tbody.innerHTML = '';
    
    if (balita.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><div class="empty-state-icon">📭</div><div class="empty-state-text">Belum ada data balita</div></td></tr>';
        return;
    }
    
    balita.forEach(b => {
        const nikDisplay = b.no_nik ? b.nik : 'Tidak punya NIK';
        const row = `
            <tr>
                <td>${nikDisplay}</td>
                <td><strong>${b.nama_balita}</strong></td>
                <td>${formatDate(b.tanggal_lahir)}</td>
                <td>${b.jenis_kelamin === 'L' ? '👦 Laki-laki' : '👧 Perempuan'}</td>
                <td>${b.nama_ibu}</td>
                <td>${b.no_wa}</td>
                <td class="action-buttons">
                    <button class="btn btn-sm btn-secondary" onclick="viewBalitaDetail(${b.id})">👁️ Detail</button>
                    <button class="btn btn-sm btn-warning" onclick="editBalita(${b.id})">✏️ Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteBalita(${b.id})">🗑️ Hapus</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function loadIbuHamilData() {
    const ibuHamil = db.get('ibu_hamil');
    const tbody = document.getElementById('ibuHamilList');
    tbody.innerHTML = '';
    
    if (ibuHamil.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state"><div class="empty-state-icon">📭</div><div class="empty-state-text">Belum ada data ibu hamil</div></td></tr>';
        return;
    }
    
    ibuHamil.forEach(i => {
        const nikDisplay = i.no_nik ? i.nik : 'Tidak punya NIK';
        const row = `
            <tr>
                <td>${nikDisplay}</td>
                <td><strong>${i.nama_ibu}</strong></td>
                <td>${i.umur} tahun</td>
                <td>${i.usia_kehamilan} minggu</td>
                <td>${i.no_wa}</td>
                <td class="action-buttons">
                    <button class="btn btn-sm btn-secondary" onclick="viewIbuHamilDetail(${i.id})">👁️ Detail</button>
                    <button class="btn btn-sm btn-warning" onclick="editIbuHamil(${i.id})">✏️ Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteIbuHamil(${i.id})">🗑️ Hapus</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function loadPenimbanganData() {
    const penimbangan = db.get('penimbangan');
    const balita = db.get('balita');
    const tbody = document.getElementById('penimbanganList');
    tbody.innerHTML = '';
    
    if (penimbangan.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state"><div class="empty-state-icon">📭</div><div class="empty-state-text">Belum ada data penimbangan</div></td></tr>';
        return;
    }
    
    penimbangan.forEach(p => {
        const balitaData = balita.find(b => b.id === p.id_balita);
        const row = `
            <tr>
                <td>${formatDate(p.tanggal)}</td>
                <td><strong>${balitaData ? balitaData.nama_balita : '-'}</strong></td>
                <td>${p.berat_badan} kg</td>
                <td>${p.tinggi_badan} cm</td>
                <td class="action-buttons">
                    <button class="btn btn-sm btn-warning" onclick="editPenimbangan(${p.id})">✏️ Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deletePenimbangan(${p.id})">🗑️ Hapus</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function loadImunisasiData() {
    const imunisasi = db.get('imunisasi');
    const balita = db.get('balita');
    const tbody = document.getElementById('imunisasiList');
    tbody.innerHTML = '';
    
    if (imunisasi.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state"><div class="empty-state-icon">📭</div><div class="empty-state-text">Belum ada data imunisasi</div></td></tr>';
        return;
    }
    
    imunisasi.forEach(i => {
        const balitaData = balita.find(b => b.id === i.id_balita);
        let statusBadge = '';
        if (i.status === 'pending') {
            statusBadge = '<span class="badge badge-warning">Menunggu Validasi</span>';
        } else if (i.status === 'approved') {
            statusBadge = '<span class="badge badge-success">Tervalidasi</span>';
        } else {
            statusBadge = '<span class="badge badge-danger">Ditolak</span>';
        }
        
        const row = `
            <tr>
                <td>${formatDate(i.tanggal)}</td>
                <td><strong>${balitaData ? balitaData.nama_balita : '-'}</strong></td>
                <td><span class="badge badge-info">${i.jenis_imunisasi}</span></td>
                <td>${statusBadge}</td>
                <td class="action-buttons">
                    ${i.status === 'pending' ? `
                        <button class="btn btn-sm btn-warning" onclick="editImunisasi(${i.id})">✏️ Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteImunisasi(${i.id})">🗑️ Hapus</button>
                    ` : `
                        <button class="btn btn-sm btn-secondary" disabled>✅ Sudah Divalidasi</button>
                    `}
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function loadLaporanData() {
    const laporan = db.get('laporan');
    const tbody = document.getElementById('laporanList');
    tbody.innerHTML = '';
    
    if (laporan.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-state"><div class="empty-state-icon">📭</div><div class="empty-state-text">Belum ada laporan</div></td></tr>';
        return;
    }
    
    laporan.forEach(l => {
        let badge = '';
        if (l.status_validasi === 'pending') {
            badge = '<span class="badge badge-warning">Menunggu Validasi</span>';
        } else if (l.status_validasi === 'approved') {
            badge = '<span class="badge badge-success">Disetujui</span>';
        } else {
            badge = '<span class="badge badge-danger">Ditolak</span>';
        }
        
        const row = `
            <tr>
                <td>${formatMonth(l.bulan, l.tahun)}</td>
                <td>${l.tahun}</td>
                <td>${badge}</td>
                <td class="action-buttons">
                    <button class="btn btn-sm btn-secondary" onclick="viewLaporan(${l.id})">👁️ Lihat</button>
                    <button class="btn btn-sm btn-secondary" onclick="printLaporan(${l.id})">🖨️ Cetak</button>
                    ${l.status_validasi === 'pending' ? `<button class="btn btn-sm btn-danger" onclick="deleteLaporan(${l.id})">🗑️ Hapus</button>` : ''}
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// ==================== LOAD BIDAN DATA ====================
function loadBidanDashboard() {
    const balita = db.get('balita');
    const ibuHamil = db.get('ibu_hamil');
    const imunisasi = db.get('imunisasi');
    
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();
    
    const pendingValidasi = imunisasi.filter(i => i.status === 'pending').length;
    const tervalidasiBulanIni = imunisasi.filter(i => {
        const date = new Date(i.tanggal);
        return i.status === 'approved' && 
               date.getMonth() + 1 === currentMonth && 
               date.getFullYear() === currentYear;
    }).length;
    
    document.getElementById('bidanTotalBalita').textContent = balita.length;
    document.getElementById('bidanTotalIbuHamil').textContent = ibuHamil.length;
    document.getElementById('bidanPendingValidasi').textContent = pendingValidasi;
    document.getElementById('bidanTervalidasi').textContent = tervalidasiBulanIni;
    
    const pendingImunisasi = imunisasi.filter(i => i.status === 'pending');
    const tbody = document.getElementById('bidanDashboardValidasiList');
    tbody.innerHTML = '';
    
    if (pendingImunisasi.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-state"><div class="empty-state-icon">✅</div><div class="empty-state-text">Tidak ada imunisasi yang menunggu validasi</div></td></tr>';
    } else {
        pendingImunisasi.forEach(i => {
            const balitaData = balita.find(b => b.id === i.id_balita);
            const row = `
                <tr>
                    <td>${formatDate(i.tanggal)}</td>
                    <td><strong>${balitaData ? balitaData.nama_balita : '-'}</strong></td>
                    <td><span class="badge badge-info">${i.jenis_imunisasi}</span></td>
                    <td class="action-buttons">
                        <button class="btn btn-sm btn-success" onclick="validateImunisasi(${i.id}, 'approved')">✅ Setujui</button>
                        <button class="btn btn-sm btn-danger" onclick="validateImunisasi(${i.id}, 'rejected')">❌ Tolak</button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    }
}

function loadBidanBalitaData() {
    const balita = db.get('balita');
    const tbody = document.getElementById('bidanBalitaList');
    tbody.innerHTML = '';
    
    if (balita.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><div class="empty-state-icon">📭</div><div class="empty-state-text">Belum ada data balita</div></td></tr>';
        return;
    }
    
    balita.forEach(b => {
        const nikDisplay = b.no_nik ? b.nik : 'Tidak punya NIK';
        const row = `
            <tr>
                <td>${nikDisplay}</td>
                <td><strong>${b.nama_balita}</strong></td>
                <td>${formatDate(b.tanggal_lahir)}</td>
                <td>${b.jenis_kelamin === 'L' ? '👦 Laki-laki' : '👧 Perempuan'}</td>
                <td>${b.nama_ibu}</td>
                <td>${b.no_wa}</td>
                <td class="action-buttons">
                    <button class="btn btn-sm btn-secondary" onclick="viewBalitaDetail(${b.id})">👁️ Detail</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function loadBidanIbuHamilData() {
    const ibuHamil = db.get('ibu_hamil');
    const tbody = document.getElementById('bidanIbuHamilList');
    tbody.innerHTML = '';
    
    if (ibuHamil.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state"><div class="empty-state-icon">📭</div><div class="empty-state-text">Belum ada data ibu hamil</div></td></tr>';
        return;
    }
    
    ibuHamil.forEach(i => {
        const nikDisplay = i.no_nik ? i.nik : 'Tidak punya NIK';
        const row = `
            <tr>
                <td>${nikDisplay}</td>
                <td><strong>${i.nama_ibu}</strong></td>
                <td>${i.umur} tahun</td>
                <td>${i.usia_kehamilan} minggu</td>
                <td>${i.no_wa}</td>
                <td class="action-buttons">
                    <button class="btn btn-sm btn-secondary" onclick="viewIbuHamilDetail(${i.id})">👁️ Detail</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function loadBidanValidasiData() {
    const imunisasi = db.get('imunisasi');
    const balita = db.get('balita');
    
    const tbody = document.getElementById('bidanImunisasiList');
    tbody.innerHTML = '';
    
    if (imunisasi.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state"><div class="empty-state-icon">📭</div><div class="empty-state-text">Belum ada data imunisasi</div></td></tr>';
        return;
    }
    
    imunisasi.forEach(i => {
        const balitaData = balita.find(b => b.id === i.id_balita);
        let statusBadge = '';
        let actions = '';
        
        if (i.status === 'pending') {
            statusBadge = '<span class="badge badge-warning">Menunggu Validasi</span>';
            actions = `
                <button class="btn btn-sm btn-success" onclick="validateImunisasi(${i.id}, 'approved')">✅ Setujui</button>
                <button class="btn btn-sm btn-danger" onclick="validateImunisasi(${i.id}, 'rejected')">❌ Tolak</button>
            `;
        } else if (i.status === 'approved') {
            statusBadge = '<span class="badge badge-success">Tervalidasi</span>';
            actions = '<button class="btn btn-sm btn-secondary" disabled>✅ Sudah Divalidasi</button>';
        } else {
            statusBadge = '<span class="badge badge-danger">Ditolak</span>';
            actions = '<button class="btn btn-sm btn-secondary" disabled>❌ Ditolak</button>';
        }
        
        const row = `
            <tr>
                <td>${formatDate(i.tanggal)}</td>
                <td><strong>${balitaData ? balitaData.nama_balita : '-'}</strong></td>
                <td><span class="badge badge-info">${i.jenis_imunisasi}</span></td>
                <td>${statusBadge}</td>
                <td class="action-buttons">${actions}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function loadBidanLaporanData() {
    const laporan = db.get('laporan');
    const tbody = document.getElementById('bidanLaporanList');
    tbody.innerHTML = '';
    
    if (laporan.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-state"><div class="empty-state-icon">📭</div><div class="empty-state-text">Belum ada laporan</div></td></tr>';
        return;
    }
    
    laporan.forEach(l => {
        let badge = '';
        let actions = '';
        
        if (l.status_validasi === 'pending') {
            badge = '<span class="badge badge-warning">Menunggu Validasi</span>';
            actions = `
                <button class="btn btn-sm btn-secondary" onclick="viewLaporan(${l.id})">👁️ Lihat Laporan</button>
                <button class="btn btn-sm btn-success" onclick="validateLaporan(${l.id}, 'approved')">✅ Setujui</button>
                <button class="btn btn-sm btn-danger" onclick="validateLaporan(${l.id}, 'rejected')">❌ Tolak</button>
            `;
        } else if (l.status_validasi === 'approved') {
            badge = '<span class="badge badge-success">Disetujui</span>';
            actions = `<button class="btn btn-sm btn-secondary" onclick="printLaporan(${l.id})">🖨️ Cetak</button>`;
        } else {
            badge = '<span class="badge badge-danger">Ditolak</span>';
            actions = `<button class="btn btn-sm btn-secondary" onclick="viewLaporan(${l.id})">👁️ Lihat</button>`;
        }
        
        const row = `
            <tr>
                <td>${formatMonth(l.bulan, l.tahun)}</td>
                <td>${l.tahun}</td>
                <td>${badge}</td>
                <td class="action-buttons">${actions}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// File akan dilanjutkan di bagian berikutnya...
console.log('Core functions loaded. Loading CRUD functions...');

// ==================== CRUD BALITA ====================
function tambahBalita() {
    const content = `
        <div class="modal-header">
            <h2 class="modal-title">Tambah Data Balita</h2>
        </div>
        <form id="formTambahBalita">
            <div class="form-checkbox-group">
                <input type="checkbox" class="form-checkbox" id="tidakPunyaNIK" name="no_nik">
                <label class="form-label" for="tidakPunyaNIK" style="margin: 0;">Tidak Punya NIK</label>
            </div>
            
            <div class="form-group" id="nikGroup">
                <label class="form-label">NIK</label>
                <input type="text" class="form-input" id="nikInput" name="nik" maxlength="16" required>
            </div>
            
            <div class="form-grid">
                <div class="form-group">
                    <label class="form-label">Nama Lengkap Balita</label>
                    <input type="text" class="form-input" name="nama_balita" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Tanggal Lahir</label>
                    <input type="date" class="form-input" name="tanggal_lahir" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Jenis Kelamin</label>
                    <select class="form-select" name="jenis_kelamin" required>
                        <option value="">Pilih</option>
                        <option value="L">Laki-laki</option>
                        <option value="P">Perempuan</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Nama Ibu</label>
                    <input type="text" class="form-input" name="nama_ibu" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Pekerjaan Ibu</label>
                    <input type="text" class="form-input" name="pekerjaan Ibu" required>
                </div>
                <div class="form-group">
                    <label class="form-label">No. WhatsApp</label>
                    <input type="text" class="form-input" name="no_wa" placeholder="08xxxxxxxxxx" required>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Alamat Domisili</label>
                <input type="text" class="form-input" name="alamat" placeholder="Jl. Nama Jalan, RT/RW" required>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button>
                <button type="submit" class="btn btn-success">💾 Simpan</button>
            </div>
        </form>
    `;
    showModal(content);
    
    document.getElementById('tidakPunyaNIK').addEventListener('change', function() {
        const nikInput = document.getElementById('nikInput');
        if (this.checked) {
            nikInput.required = false;
            nikInput.disabled = true;
            nikInput.value = '';
        } else {
            nikInput.required = true;
            nikInput.disabled = false;
        }
    });
    
    document.getElementById('formTambahBalita').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        data.no_nik = !document.getElementById('tidakPunyaNIK').checked;
        
        db.add('balita', data);
        showAlert('Data balita berhasil ditambahkan!');
        loadBalitaData();
        loadKaderDashboard();
        closeModal();
    });
}

function editBalita(id) {
    const balita = db.get('balita').find(b => b.id === id);
    if (!balita) return;
    
    const content = `
        <div class="modal-header">
            <h2 class="modal-title">Edit Data Balita</h2>
        </div>
        <form id="formEditBalita">
            <div class="form-checkbox-group">
                <input type="checkbox" class="form-checkbox" id="tidakPunyaNIK" ${!balita.no_nik ? 'checked' : ''}>
                <label class="form-label" for="tidakPunyaNIK" style="margin: 0;">Tidak Punya NIK</label>
            </div>
            
            <div class="form-group">
                <label class="form-label">NIK</label>
                <input type="text" class="form-input" id="nikInput" name="nik" value="${balita.nik || ''}" maxlength="16" ${!balita.no_nik ? '' : 'disabled'}>
            </div>
            
            <div class="form-grid">
                <div class="form-group">
                    <label class="form-label">Nama Lengkap Balita</label>
                    <input type="text" class="form-input" name="nama_balita" value="${balita.nama_balita}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Tanggal Lahir</label>
                    <input type="date" class="form-input" name="tanggal_lahir" value="${balita.tanggal_lahir}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Jenis Kelamin</label>
                    <select class="form-select" name="jenis_kelamin" required>
                        <option value="L" ${balita.jenis_kelamin === 'L' ? 'selected' : ''}>Laki-laki</option>
                        <option value="P" ${balita.jenis_kelamin === 'P' ? 'selected' : ''}>Perempuan</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Nama Ibu</label>
                    <input type="text" class="form-input" name="nama_ibu" value="${balita.nama_ibu}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Pekerjaan Ibu</label>
                    <input type="text" class="form-input" name="pekerjaan Ibu" value="${balita.pekerjaan || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">No. WhatsApp</label>
                    <input type="text" class="form-input" name="no_wa" value="${balita.no_wa}" required>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Alamat Domisili</label>
                <input type="text" class="form-input" name="alamat" value="${balita.alamat}" required>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button>
                <button type="submit" class="btn btn-success">💾 Update</button>
            </div>
        </form>
    `;
    showModal(content);
    
    document.getElementById('tidakPunyaNIK').addEventListener('change', function() {
        const nikInput = document.getElementById('nikInput');
        if (this.checked) {
            nikInput.required = false;
            nikInput.disabled = true;
            nikInput.value = '';
        } else {
            nikInput.required = true;
            nikInput.disabled = false;
        }
    });
    
    document.getElementById('formEditBalita').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        data.no_nik = !document.getElementById('tidakPunyaNIK').checked;
        
        db.update('balita', id, data);
        showAlert('Data balita berhasil diupdate!');
        loadBalitaData();
        loadKaderDashboard();
        closeModal();
    });
}

function deleteBalita(id) {
    if (confirm('Apakah Anda yakin ingin menghapus data balita ini?')) {
        db.delete('balita', id);
        showAlert('Data balita berhasil dihapus!');
        loadBalitaData();
        loadKaderDashboard();
    }
}

function viewBalitaDetail(id) {
    const balita = db.get('balita').find(b => b.id === id);
    const penimbangan = db.get('penimbangan').filter(p => p.id_balita === id);
    const imunisasi = db.get('imunisasi').filter(i => i.id_balita === id);
    
    let penimbanganList = penimbangan.map(p => `
        <tr>
            <td>${formatDate(p.tanggal)}</td>
            <td>${p.berat_badan} kg</td>
            <td>${p.tinggi_badan} cm</td>
        </tr>
    `).join('');
    
    let imunisasiList = imunisasi.map(i => {
        let status = '';
        if (i.status === 'pending') status = '<span class="badge badge-warning">Menunggu</span>';
        else if (i.status === 'approved') status = '<span class="badge badge-success">Tervalidasi</span>';
        else status = '<span class="badge badge-danger">Ditolak</span>';
        
        return `
            <tr>
                <td>${formatDate(i.tanggal)}</td>
                <td>${i.jenis_imunisasi}</td>
                <td>${status}</td>
            </tr>
        `;
    }).join('');
    
    const nikDisplay = balita.no_nik ? balita.nik : 'Tidak punya NIK';
    
    const content = `
        <div class="modal-header">
            <h2 class="modal-title">Detail Balita</h2>
        </div>
        <div style="margin-bottom: 2rem;">
            <h3 style="color: var(--primary); margin-bottom: 1rem;">Informasi Balita</h3>
            <div class="form-grid">
                <p><strong>NIK:</strong> ${nikDisplay}</p>
                <p><strong>Nama:</strong> ${balita.nama_balita}</p>
                <p><strong>Tanggal Lahir:</strong> ${formatDate(balita.tanggal_lahir)}</p>
                <p><strong>Jenis Kelamin:</strong> ${balita.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</p>
                <p><strong>Nama Ibu:</strong> ${balita.nama_ibu}</p>
                <p><strong>Pekerjaan:</strong> ${balita.pekerjaan || '-'}</p>
                <p><strong>No. WhatsApp:</strong> ${balita.no_wa}</p>
            </div>
            <p><strong>Alamat:</strong> ${balita.alamat}</p>
        </div>
        
        <div style="margin-bottom: 2rem;">
            <h3 style="color: var(--primary); margin-bottom: 1rem;">Riwayat Penimbangan</h3>
            <table>
                <thead>
                    <tr>
                        <th>Tanggal</th>
                        <th>Berat Badan</th>
                        <th>Tinggi Badan</th>
                    </tr>
                </thead>
                <tbody>
                    ${penimbanganList || '<tr><td colspan="3">Belum ada data penimbangan</td></tr>'}
                </tbody>
            </table>
        </div>
        
        <div>
            <h3 style="color: var(--primary); margin-bottom: 1rem;">Riwayat Imunisasi</h3>
            <table>
                <thead>
                    <tr>
                        <th>Tanggal</th>
                        <th>Jenis Imunisasi</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${imunisasiList || '<tr><td colspan="3">Belum ada data imunisasi</td></tr>'}
                </tbody>
            </table>
        </div>
        
        <div class="form-actions">
            <button class="btn btn-secondary" onclick="closeModal()">Tutup</button>
        </div>
    `;
    showModal(content);
}

// ==================== CRUD IBU HAMIL ====================
function tambahIbuHamil() {
    const content = `
        <div class="modal-header">
            <h2 class="modal-title">Tambah Data Ibu Hamil</h2>
        </div>
        <form id="formTambahIbuHamil">
            <div class="form-checkbox-group">
                <input type="checkbox" class="form-checkbox" id="tidakPunyaNIKIbu" name="no_nik">
                <label class="form-label" for="tidakPunyaNIKIbu" style="margin: 0;">Tidak Punya NIK</label>
            </div>
            
            <div class="form-group" id="nikGroupIbu">
                <label class="form-label">NIK</label>
                <input type="text" class="form-input" id="nikInputIbu" name="nik" maxlength="16" required>
            </div>
            
            <div class="form-grid">
                <div class="form-group">
                    <label class="form-label">Nama Lengkap</label>
                    <input type="text" class="form-input" name="nama_ibu" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Tanggal Lahir</label>
                    <input type="date" class="form-input" name="tanggal_lahir" id="tanggalLahirIbu" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Umur (tahun)</label>
                    <input type="number" class="form-input" name="umur" id="umurInputIbu" readonly>
                </div>
                <div class="form-group">
                    <label class="form-label">Usia Kehamilan (minggu)</label>
                    <input type="number" class="form-input" name="usia_kehamilan" min="1" max="42" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Pekerjaan</label>
                    <input type="text" class="form-input" name="pekerjaan" required>
                </div>
                <div class="form-group">
                    <label class="form-label">No. WhatsApp</label>
                    <input type="text" class="form-input" name="no_wa" placeholder="08xxxxxxxxxx" required>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Alamat Domisili</label>
                <input type="text" class="form-input" name="alamat" placeholder="Jl. Nama Jalan, RT/RW" required>
            </div>
            <div class="form-group">
                <label class="form-label">Tanggal Pemeriksaan Selanjutnya</label>
                <input type="date" class="form-input" name="tanggal_pemeriksaan" required>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button>
                <button type="submit" class="btn btn-success">💾 Simpan</button>
            </div>
        </form>
    `;
    showModal(content);
    
    document.getElementById('tidakPunyaNIKIbu').addEventListener('change', function() {
        const nikInput = document.getElementById('nikInputIbu');
        if (this.checked) {
            nikInput.required = false;
            nikInput.disabled = true;
            nikInput.value = '';
        } else {
            nikInput.required = true;
            nikInput.disabled = false;
        }
    });
    
    document.getElementById('tanggalLahirIbu').addEventListener('change', function() {
        const umur = hitungUmur(this.value);
        document.getElementById('umurInputIbu').value = umur;
    });
    
    document.getElementById('formTambahIbuHamil').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        data.no_nik = !document.getElementById('tidakPunyaNIKIbu').checked;
        data.umur = parseInt(data.umur);
        data.usia_kehamilan = parseInt(data.usia_kehamilan);
        data.status_pemeriksaan = 'belum';
        
        db.add('ibu_hamil', data);
        showAlert('Data ibu hamil berhasil ditambahkan!');
        loadIbuHamilData();
        loadKaderDashboard();
        closeModal();
    });
}

function editIbuHamil(id) {
    const ibuHamil = db.get('ibu_hamil').find(i => i.id === id);
    if (!ibuHamil) return;
    
    const content = `
        <div class="modal-header">
            <h2 class="modal-title">Edit Data Ibu Hamil</h2>
        </div>
        <form id="formEditIbuHamil">
            <div class="form-checkbox-group">
                <input type="checkbox" class="form-checkbox" id="tidakPunyaNIKIbu" ${!ibuHamil.no_nik ? 'checked' : ''}>
                <label class="form-label" for="tidakPunyaNIKIbu" style="margin: 0;">Tidak Punya NIK</label>
            </div>
            
            <div class="form-group">
                <label class="form-label">NIK</label>
                <input type="text" class="form-input" id="nikInputIbu" name="nik" value="${ibuHamil.nik || ''}" maxlength="16" ${!ibuHamil.no_nik ? '' : 'disabled'}>
            </div>
            
            <div class="form-grid">
                <div class="form-group">
                    <label class="form-label">Nama Lengkap</label>
                    <input type="text" class="form-input" name="nama_ibu" value="${ibuHamil.nama_ibu}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Tanggal Lahir</label>
                    <input type="date" class="form-input" name="tanggal_lahir" id="tanggalLahirIbu" value="${ibuHamil.tanggal_lahir || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Umur (tahun)</label>
                    <input type="number" class="form-input" name="umur" id="umurInputIbu" value="${ibuHamil.umur}" readonly>
                </div>
                <div class="form-group">
                    <label class="form-label">Usia Kehamilan (minggu)</label>
                    <input type="number" class="form-input" name="usia_kehamilan" value="${ibuHamil.usia_kehamilan}" min="1" max="42" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Pekerjaan</label>
                    <input type="text" class="form-input" name="pekerjaan" value="${ibuHamil.pekerjaan || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">No. WhatsApp</label>
                    <input type="text" class="form-input" name="no_wa" value="${ibuHamil.no_wa}" required>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Alamat Domisili</label>
                <input type="text" class="form-input" name="alamat" value="${ibuHamil.alamat}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Tanggal Pemeriksaan Selanjutnya</label>
                <input type="date" class="form-input" name="tanggal_pemeriksaan" value="${ibuHamil.tanggal_pemeriksaan || ''}" required>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button>
                <button type="submit" class="btn btn-success">💾 Update</button>
            </div>
        </form>
    `;
    showModal(content);
    
    document.getElementById('tidakPunyaNIKIbu').addEventListener('change', function() {
        const nikInput = document.getElementById('nikInputIbu');
        if (this.checked) {
            nikInput.required = false;
            nikInput.disabled = true;
            nikInput.value = '';
        } else {
            nikInput.required = true;
            nikInput.disabled = false;
        }
    });
    
    document.getElementById('tanggalLahirIbu').addEventListener('change', function() {
        const umur = hitungUmur(this.value);
        document.getElementById('umurInputIbu').value = umur;
    });
    
    document.getElementById('formEditIbuHamil').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        data.no_nik = !document.getElementById('tidakPunyaNIKIbu').checked;
        data.umur = parseInt(data.umur);
        data.usia_kehamilan = parseInt(data.usia_kehamilan);
        
        db.update('ibu_hamil', id, data);
        showAlert('Data ibu hamil berhasil diupdate!');
        loadIbuHamilData();
        loadKaderDashboard();
        closeModal();
    });
}

function deleteIbuHamil(id) {
    if (confirm('Apakah Anda yakin ingin menghapus data ibu hamil ini?')) {
        db.delete('ibu_hamil', id);
        showAlert('Data ibu hamil berhasil dihapus!');
        loadIbuHamilData();
        loadKaderDashboard();
    }
}

function viewIbuHamilDetail(id) {
    const ibuHamil = db.get('ibu_hamil').find(i => i.id === id);
    const nikDisplay = ibuHamil.no_nik ? ibuHamil.nik : 'Tidak punya NIK';
    
    let statusPemeriksaan = ibuHamil.status_pemeriksaan === 'sudah' ? 
        '<span class="badge badge-success">Sudah Diperiksa</span>' : 
        '<span class="badge badge-warning">Belum Diperiksa</span>';
    
    const content = `
        <div class="modal-header">
            <h2 class="modal-title">Detail Ibu Hamil</h2>
        </div>
        <div style="margin-bottom: 2rem;">
            <h3 style="color: var(--primary); margin-bottom: 1rem;">Informasi Ibu Hamil</h3>
            <div class="form-grid">
                <p><strong>NIK:</strong> ${nikDisplay}</p>
                <p><strong>Nama:</strong> ${ibuHamil.nama_ibu}</p>
                <p><strong>Tanggal Lahir:</strong> ${formatDate(ibuHamil.tanggal_lahir)}</p>
                <p><strong>Umur:</strong> ${ibuHamil.umur} tahun</p>
                <p><strong>Usia Kehamilan:</strong> ${ibuHamil.usia_kehamilan} minggu</p>
                <p><strong>Pekerjaan:</strong> ${ibuHamil.pekerjaan || '-'}</p>
                <p><strong>No. WhatsApp:</strong> ${ibuHamil.no_wa}</p>
                <p><strong>Tanggal Pemeriksaan:</strong> ${formatDate(ibuHamil.tanggal_pemeriksaan)}</p>
                <p><strong>Status Pemeriksaan:</strong> ${statusPemeriksaan}</p>
            </div>
            <p><strong>Alamat:</strong> ${ibuHamil.alamat}</p>
        </div>
        
        <div class="form-actions">
            <button class="btn btn-secondary" onclick="closeModal()">Tutup</button>
        </div>
    `;
    showModal(content);
}
// ==================== CRUD PENIMBANGAN ====================
function tambahPenimbangan() {
    const balita = db.get('balita');
    const balitaOptions = balita.map(b => `<option value="${b.id}">${b.nama_balita}</option>`).join('');
    
    const content = `
        <div class="modal-header">
            <h2 class="modal-title">Tambah Data Penimbangan</h2>
        </div>
        <form id="formTambahPenimbangan">
            <div class="form-grid">
                <div class="form-group">
                    <label class="form-label">Nama Balita</label>
                    <select class="form-select" name="id_balita" required>
                        <option value="">Pilih Balita</option>
                        ${balitaOptions}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Tanggal Pemeriksaan</label>
                    <input type="date" class="form-input" name="tanggal" value="${new Date().toISOString().split('T')[0]}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Berat Badan (kg)</label>
                    <input type="number" step="0.1" class="form-input" name="berat_badan" placeholder="10.5" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Tinggi Badan (cm)</label>
                    <input type="number" step="0.1" class="form-input" name="tinggi_badan" placeholder="75.5" required>
                </div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button>
                <button type="submit" class="btn btn-success">💾 Simpan</button>
            </div>
        </form>
    `;
    showModal(content);
    
    document.getElementById('formTambahPenimbangan').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        data.id_balita = parseInt(data.id_balita);
        data.berat_badan = parseFloat(data.berat_badan);
        data.tinggi_badan = parseFloat(data.tinggi_badan);
        
        db.add('penimbangan', data);
        showAlert('Data penimbangan berhasil ditambahkan!');
        loadPenimbanganData();
        loadKaderDashboard();
        closeModal();
    });
}

function editPenimbangan(id) {
    const penimbangan = db.get('penimbangan').find(p => p.id === id);
    const balita = db.get('balita');
    const balitaOptions = balita.map(b => 
        `<option value="${b.id}" ${b.id === penimbangan.id_balita ? 'selected' : ''}>${b.nama_balita}</option>`
    ).join('');
    
    const content = `
        <div class="modal-header">
            <h2 class="modal-title">Edit Data Penimbangan</h2>
        </div>
        <form id="formEditPenimbangan">
            <div class="form-grid">
                <div class="form-group">
                    <label class="form-label">Nama Balita</label>
                    <select class="form-select" name="id_balita" required>
                        ${balitaOptions}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Tanggal Pemeriksaan</label>
                    <input type="date" class="form-input" name="tanggal" value="${penimbangan.tanggal}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Berat Badan (kg)</label>
                    <input type="number" step="0.1" class="form-input" name="berat_badan" value="${penimbangan.berat_badan}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Tinggi Badan (cm)</label>
                    <input type="number" step="0.1" class="form-input" name="tinggi_badan" value="${penimbangan.tinggi_badan}" required>
                </div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button>
                <button type="submit" class="btn btn-success">💾 Update</button>
            </div>
        </form>
    `;
    showModal(content);
    
    document.getElementById('formEditPenimbangan').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        data.id_balita = parseInt(data.id_balita);
        data.berat_badan = parseFloat(data.berat_badan);
        data.tinggi_badan = parseFloat(data.tinggi_badan);
        
        db.update('penimbangan', id, data);
        showAlert('Data penimbangan berhasil diupdate!');
        loadPenimbanganData();
        loadKaderDashboard();
        closeModal();
    });
}

function deletePenimbangan(id) {
    if (confirm('Apakah Anda yakin ingin menghapus data penimbangan ini?')) {
        db.delete('penimbangan', id);
        showAlert('Data penimbangan berhasil dihapus!');
        loadPenimbanganData();
        loadKaderDashboard();
    }
}
// ==================== CRUD IMUNISASI ====================
function tambahImunisasi() {
    const balita = db.get('balita');
    const balitaOptions = balita.map(b => `<option value="${b.id}">${b.nama_balita}</option>`).join('');
    
    const jenisImunisasi = ['BCG', 'Polio 1', 'Polio 2', 'Polio 3', 'Polio 4', 'DPT 1', 'DPT 2', 'DPT 3', 'Campak', 'Hepatitis B'];
    const imunisasiOptions = jenisImunisasi.map(j => `<option value="${j}">${j}</option>`).join('');
    
    const content = `
        <div class="modal-header">
            <h2 class="modal-title">Tambah Data Imunisasi</h2>
        </div>
        <form id="formTambahImunisasi">
            <div class="form-grid">
                <div class="form-group">
                    <label class="form-label">Nama Balita</label>
                    <select class="form-select" name="id_balita" required>
                        <option value="">Pilih Balita</option>
                        ${balitaOptions}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Jenis Imunisasi</label>
                    <select class="form-select" name="jenis_imunisasi" required>
                        <option value="">Pilih Jenis</option>
                        ${imunisasiOptions}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Tanggal Pemeriksaan</label>
                    <input type="date" class="form-input" name="tanggal" value="${new Date().toISOString().split('T')[0]}" required>
                </div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button>
                <button type="submit" class="btn btn-success">💾 Simpan</button>
            </div>
        </form>
    `;
    showModal(content);
    
    document.getElementById('formTambahImunisasi').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        data.id_balita = parseInt(data.id_balita);
        data.status = 'pending';
        data.catatan_bidan = '';
        
        db.add('imunisasi', data);
        showAlert('Data imunisasi berhasil ditambahkan! Menunggu validasi bidan.');
        loadImunisasiData();
        loadKaderDashboard();
        closeModal();
    });
}

function editImunisasi(id) {
    const imunisasi = db.get('imunisasi').find(i => i.id === id);
    const balita = db.get('balita');
    const balitaOptions = balita.map(b => 
        `<option value="${b.id}" ${b.id === imunisasi.id_balita ? 'selected' : ''}>${b.nama_balita}</option>`
    ).join('');
    
    const jenisImunisasi = ['BCG', 'Polio 1', 'Polio 2', 'Polio 3', 'Polio 4', 'DPT 1', 'DPT 2', 'DPT 3', 'Campak', 'Hepatitis B'];
    const imunisasiOptions = jenisImunisasi.map(j => 
        `<option value="${j}" ${j === imunisasi.jenis_imunisasi ? 'selected' : ''}>${j}</option>`
    ).join('');
    
    const content = `
        <div class="modal-header">
            <h2 class="modal-title">Edit Data Imunisasi</h2>
        </div>
        <form id="formEditImunisasi">
            <div class="form-grid">
                <div class="form-group">
                    <label class="form-label">Nama Balita</label>
                    <select class="form-select" name="id_balita" required>
                        ${balitaOptions}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Jenis Imunisasi</label>
                    <select class="form-select" name="jenis_imunisasi" required>
                        ${imunisasiOptions}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Tanggal Pemeriksaan</label>
                    <input type="date" class="form-input" name="tanggal" value="${imunisasi.tanggal}" required>
                </div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button>
                <button type="submit" class="btn btn-success">💾 Update</button>
            </div>
        </form>
    `;
    showModal(content);
    
    document.getElementById('formEditImunisasi').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        data.id_balita = parseInt(data.id_balita);
        
        db.update('imunisasi', id, data);
        showAlert('Data imunisasi berhasil diupdate!');
        loadImunisasiData();
        loadKaderDashboard();
        closeModal();
    });
}

function deleteImunisasi(id) {
    if (confirm('Apakah Anda yakin ingin menghapus data imunisasi ini?')) {
        db.delete('imunisasi', id);
        showAlert('Data imunisasi berhasil dihapus!');
        loadImunisasiData();
        loadKaderDashboard();
    }
}

// ==================== VALIDASI IMUNISASI (BIDAN) ====================
function validateImunisasi(id, status) {
    const imunisasi = db.get('imunisasi').find(i => i.id === id);
    const balita = db.get('balita').find(b => b.id === imunisasi.id_balita);
    
    const statusText = status === 'approved' ? 'Menyetujui' : 'Menolak';
    
    const content = `
        <div class="modal-header">
            <h2 class="modal-title">${statusText} Imunisasi</h2>
        </div>
        <div style="margin-bottom: 1.5rem;">
            <p><strong>Nama Balita:</strong> ${balita ? balita.nama_balita : '-'}</p>
            <p><strong>Jenis Imunisasi:</strong> ${imunisasi.jenis_imunisasi}</p>
            <p><strong>Tanggal:</strong> ${formatDate(imunisasi.tanggal)}</p>
        </div>
        <form id="formValidasiImunisasi">
            <div class="form-group">
                <label class="form-label">Catatan Bidan <span style="color: red;">*</span></label>
                <textarea class="form-input" name="catatan_bidan" rows="4" placeholder="Masukkan catatan hasil pemeriksaan imunisasi..." required style="min-height: 100px;"></textarea>
                <small style="color: var(--text-secondary);">Catatan wajib diisi untuk validasi</small>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button>
                <button type="submit" class="btn ${status === 'approved' ? 'btn-success' : 'btn-danger'}">${status === 'approved' ? '✅ Setujui' : '❌ Tolak'}</button>
            </div>
        </form>
    `;
    showModal(content);
    
    document.getElementById('formValidasiImunisasi').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const catatan = formData.get('catatan_bidan');
        
        if (!catatan || catatan.trim() === '') {
            showAlert('Catatan harus diisi!', 'danger');
            return;
        }
        
        // Update imunisasi status dan catatan
        db.update('imunisasi', id, {
            status: status,
            catatan_bidan: catatan
        });
        
        // Update status pemeriksaan balita menjadi "sudah"
        db.update('balita', imunisasi.id_balita, {
            status_pemeriksaan: 'sudah'
        });
        
        showAlert(`Imunisasi berhasil ${status === 'approved' ? 'disetujui' : 'ditolak'}!`);
        loadBidanDashboard();
        loadBidanValidasiData();
        loadBidanBalitaData();
        closeModal();
    });
}
// ==================== CRUD LAPORAN ====================
function buatLaporan() {
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
                   'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const monthOptions = months.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('');
    const currentYear = new Date().getFullYear();
    const yearOptions = Array.from({length: 5}, (_, i) => currentYear - i)
        .map(y => `<option value="${y}">${y}</option>`).join('');
    
    const content = `
        <div class="modal-header">
            <h2 class="modal-title">Buat Laporan Baru</h2>
        </div>
        <form id="formBuatLaporan">
            <div class="form-grid">
                <div class="form-group">
                    <label class="form-label">Bulan</label>
                    <select class="form-select" name="bulan" required>
                        <option value="">Pilih Bulan</option>
                        ${monthOptions}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Tahun</label>
                    <select class="form-select" name="tahun" required>
                        ${yearOptions}
                    </select>
                </div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button>
                <button type="submit" class="btn btn-success">📝 Buat Laporan</button>
            </div>
        </form>
    `;
    showModal(content);
    
    document.getElementById('formBuatLaporan').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        data.bulan = parseInt(data.bulan);
        data.tahun = parseInt(data.tahun);
        data.status_validasi = 'pending';
        data.id_user = currentUser.id;
        
        db.add('laporan', data);
        showAlert('Laporan berhasil dibuat!');
        loadLaporanData();
        closeModal();
    });
}

function deleteLaporan(id) {
    if (confirm('Apakah Anda yakin ingin menghapus laporan ini?')) {
        db.delete('laporan', id);
        showAlert('Laporan berhasil dihapus!');
        loadLaporanData();
    }
}

function validateLaporan(id, status) {
    const statusText = status === 'approved' ? 'menyetujui' : 'menolak';
    if (confirm(`Apakah Anda yakin ingin ${statusText} laporan ini?`)) {
        db.update('laporan', id, { status_validasi: status });
        showAlert(`Laporan berhasil ${status === 'approved' ? 'disetujui' : 'ditolak'}!`);
        loadBidanDashboard();
        loadBidanLaporanData();
    }
}

function viewLaporan(id) {
    const laporan = db.get('laporan').find(l => l.id === id);
    const balita = db.get('balita');
    const ibuHamil = db.get('ibu_hamil');
    const penimbangan = db.get('penimbangan');
    const imunisasi = db.get('imunisasi');
    
    const filterByDate = (item) => {
        const date = new Date(item.tanggal);
        return date.getMonth() + 1 === laporan.bulan && date.getFullYear() === laporan.tahun;
    };
    
    const penimbanganBulan = penimbangan.filter(filterByDate);
    const imunisasiBulan = imunisasi.filter(filterByDate);
    
    let penimbanganTable = penimbanganBulan.map(p => {
        const balitaData = balita.find(b => b.id === p.id_balita);
        return `
            <tr>
                <td>${formatDate(p.tanggal)}</td>
                <td>${balitaData ? balitaData.nama_balita : '-'}</td>
                <td>${p.berat_badan} kg</td>
                <td>${p.tinggi_badan} cm</td>
            </tr>
        `;
    }).join('');
    
    let imunisasiTable = imunisasiBulan.map(i => {
        const balitaData = balita.find(b => b.id === i.id_balita);
        let statusBadge = '';
        if (i.status === 'approved') statusBadge = '<span class="badge badge-success">Tervalidasi</span>';
        else if (i.status === 'pending') statusBadge = '<span class="badge badge-warning">Pending</span>';
        else statusBadge = '<span class="badge badge-danger">Ditolak</span>';
        
        return `
            <tr>
                <td>${formatDate(i.tanggal)}</td>
                <td>${balitaData ? balitaData.nama_balita : '-'}</td>
                <td>${i.jenis_imunisasi}</td>
                <td>${statusBadge}</td>
            </tr>
        `;
    }).join('');
    
    let statusBadge = '';
    if (laporan.status_validasi === 'pending') statusBadge = '<span class="badge badge-warning">Menunggu Validasi</span>';
    else if (laporan.status_validasi === 'approved') statusBadge = '<span class="badge badge-success">Disetujui</span>';
    else statusBadge = '<span class="badge badge-danger">Ditolak</span>';
    
    const content = `
        <div class="modal-header">
            <h2 class="modal-title">Laporan Posyandu</h2>
            <p style="color: var(--text-secondary);">${formatMonth(laporan.bulan, laporan.tahun)} - Status: ${statusBadge}</p>
        </div>
        
        <div style="margin-bottom: 2rem;">
            <h3 style="color: var(--primary); margin-bottom: 1rem;">Ringkasan</h3>
            <div class="stats-grid" style="grid-template-columns: repeat(4, 1fr);">
                <div style="text-align: center; padding: 1rem; background: var(--bg-secondary); border-radius: 12px;">
                    <div style="font-size: 2rem; font-weight: bold; color: var(--primary);">${balita.length}</div>
                    <div style="color: var(--text-secondary); font-size: 0.9rem;">Total Balita</div>
                </div>
                <div style="text-align: center; padding: 1rem; background: var(--bg-secondary); border-radius: 12px;">
                    <div style="font-size: 2rem; font-weight: bold; color: var(--secondary);">${ibuHamil.length}</div>
                    <div style="color: var(--text-secondary); font-size: 0.9rem;">Total Ibu Hamil</div>
                </div>
                <div style="text-align: center; padding: 1rem; background: var(--bg-secondary); border-radius: 12px;">
                    <div style="font-size: 2rem; font-weight: bold; color: var(--accent);">${penimbanganBulan.length}</div>
                    <div style="color: var(--text-secondary); font-size: 0.9rem;">Penimbangan</div>
                </div>
                <div style="text-align: center; padding: 1rem; background: var(--bg-secondary); border-radius: 12px;">
                    <div style="font-size: 2rem; font-weight: bold; color: var(--success);">${imunisasiBulan.length}</div>
                    <div style="color: var(--text-secondary); font-size: 0.9rem;">Imunisasi</div>
                </div>
            </div>
        </div>
        
        <div style="margin-bottom: 2rem;">
            <h3 style="color: var(--primary); margin-bottom: 1rem;">Data Penimbangan</h3>
            <table>
                <thead>
                    <tr>
                        <th>Tanggal</th>
                        <th>Nama Balita</th>
                        <th>Berat Badan</th>
                        <th>Tinggi Badan</th>
                    </tr>
                </thead>
                <tbody>
                    ${penimbanganTable || '<tr><td colspan="4">Tidak ada data</td></tr>'}
                </tbody>
            </table>
        </div>
        
        <div>
            <h3 style="color: var(--primary); margin-bottom: 1rem;">Data Imunisasi</h3>
            <table>
                <thead>
                    <tr>
                        <th>Tanggal</th>
                        <th>Nama Balita</th>
                        <th>Jenis Imunisasi</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${imunisasiTable || '<tr><td colspan="4">Tidak ada data</td></tr>'}
                </tbody>
            </table>
        </div>
        
        <div class="form-actions">
            <button class="btn btn-secondary" onclick="closeModal()">Tutup</button>
        </div>
    `;
    showModal(content);
}

function printLaporan(id) {
    const laporan = db.get('laporan').find(l => l.id === id);
    const balita = db.get('balita');
    const ibuHamil = db.get('ibu_hamil');
    const penimbangan = db.get('penimbangan');
    const imunisasi = db.get('imunisasi');
    
    const filterByDate = (item) => {
        const date = new Date(item.tanggal);
        return date.getMonth() + 1 === laporan.bulan && date.getFullYear() === laporan.tahun;
    };
    
    const penimbanganBulan = penimbangan.filter(filterByDate);
    const imunisasiBulan = imunisasi.filter(filterByDate);
    
    let penimbanganTable = penimbanganBulan.map(p => {
        const balitaData = balita.find(b => b.id === p.id_balita);
        return `
            <tr>
                <td>${formatDate(p.tanggal)}</td>
                <td>${balitaData ? balitaData.nama_balita : '-'}</td>
                <td>${p.berat_badan} kg</td>
                <td>${p.tinggi_badan} cm</td>
            </tr>
        `;
    }).join('');
    
    let imunisasiTable = imunisasiBulan.map(i => {
        const balitaData = balita.find(b => b.id === i.id_balita);
        return `
            <tr>
                <td>${formatDate(i.tanggal)}</td>
                <td>${balitaData ? balitaData.nama_balita : '-'}</td>
                <td>${i.jenis_imunisasi}</td>
            </tr>
        `;
    }).join('');
    
    const printContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Laporan SIPOSI-KIA - ${formatMonth(laporan.bulan, laporan.tahun)}</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                h1 { text-align: center; color: #2c3e50; }
                h2 { color: #e63946; margin-top: 30px; }
                table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                th, td { padding: 12px; text-align: left; border: 1px solid #ddd; }
                th { background: #457b9d; color: white; }
                .header { text-align: center; margin-bottom: 30px; }
                .stats { display: flex; justify-content: space-around; margin: 20px 0; }
                .stat-box { text-align: center; padding: 15px; background: #f0f0f0; border-radius: 8px; }
                @media print { button { display: none; } }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>LAPORAN POSYANDU</h1>
                <p style="font-size: 1.2rem; margin: 0;">SIPOSI-KIA</p>
                <p style="font-size: 0.9rem; color: #666;">Sistem Informasi Posyandu Kesehatan Ibu dan Anak</p>
                <h2>${formatMonth(laporan.bulan, laporan.tahun)}</h2>
                <p>Status: ${laporan.status_validasi === 'approved' ? 'Disetujui' : laporan.status_validasi === 'pending' ? 'Menunggu Validasi' : 'Ditolak'}</p>
            </div>
            
            <div class="stats">
                <div class="stat-box">
                    <h3>${balita.length}</h3>
                    <p>Total Balita</p>
                </div>
                <div class="stat-box">
                    <h3>${ibuHamil.length}</h3>
                    <p>Total Ibu Hamil</p>
                </div>
                <div class="stat-box">
                    <h3>${penimbanganBulan.length}</h3>
                    <p>Penimbangan</p>
                </div>
                <div class="stat-box">
                    <h3>${imunisasiBulan.length}</h3>
                    <p>Imunisasi</p>
                </div>
            </div>
            
            <h2>Data Penimbangan</h2>
            <table>
                <thead>
                    <tr>
                        <th>Tanggal</th>
                        <th>Nama Balita</th>
                        <th>Berat Badan</th>
                        <th>Tinggi Badan</th>
                    </tr>
                </thead>
                <tbody>
                    ${penimbanganTable || '<tr><td colspan="4">Tidak ada data</td></tr>'}
                </tbody>
            </table>
            
            <h2>Data Imunisasi</h2>
            <table>
                <thead>
                    <tr>
                        <th>Tanggal</th>
                        <th>Nama Balita</th>
                        <th>Jenis Imunisasi</th>
                    </tr>
                </thead>
                <tbody>
                    ${imunisasiTable || '<tr><td colspan="3">Tidak ada data</td></tr>'}
                </tbody>
            </table>
            
            <div style="margin-top: 50px; text-align: center;">
                <button onclick="window.print()" style="padding: 10px 30px; font-size: 16px; cursor: pointer; background: #457b9d; color: white; border: none; border-radius: 8px;">🖨️ Cetak Laporan</button>
            </div>
        </body>
        </html>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
}

// ==================== EVENT LISTENERS ====================
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded - Initializing event listeners...');
    
    // Check for existing session
    checkSession();
    
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            console.log('Login form submitted');
            
            const username = document.getElementById('loginUsername').value;
            const password = document.getElementById('loginPassword').value;
            
            console.log('Login credentials:', { username, password });
            
            const user = login(username, password);
            
            if (user) {
                console.log('Login successful, role:', user.role);
                if (user.role === 'kader') {
                    showKaderDashboard();
                } else if (user.role === 'bidan') {
                    showBidanDashboard();
                }
            } else {
                console.log('Login failed');
                const alert = document.getElementById('loginAlert');
                alert.textContent = 'Username atau password tidak sesuai!';
                alert.classList.add('active');
                setTimeout(() => alert.classList.remove('active'), 3000);
            }
        });
    }
    
    // Kader Navigation
    document.querySelectorAll('#kaderDashboard .nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = e.currentTarget.dataset.page;
            
            document.querySelectorAll('#kaderDashboard .nav-link').forEach(l => l.classList.remove('active'));
            e.currentTarget.classList.add('active');
            
            document.querySelectorAll('#kaderDashboard .content-section').forEach(s => s.classList.remove('active'));
            document.getElementById(page).classList.add('active');
        });
    });
    
    // Bidan Navigation
    document.querySelectorAll('#bidanDashboard .nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = e.currentTarget.dataset.page;
            
            document.querySelectorAll('#bidanDashboard .nav-link').forEach(l => l.classList.remove('active'));
            e.currentTarget.classList.add('active');
            
            document.querySelectorAll('#bidanDashboard .content-section').forEach(s => s.classList.remove('active'));
            document.getElementById(page).classList.add('active');
        });
    });
    
    // Logout buttons
    const kaderLogout = document.getElementById('kaderLogout');
    const bidanLogout = document.getElementById('bidanLogout');
    
    if (kaderLogout) kaderLogout.addEventListener('click', logout);
    if (bidanLogout) bidanLogout.addEventListener('click', logout);
    
    // Kader Action Buttons
    const btnTambahBalita = document.getElementById('btnTambahBalita');
    const btnTambahIbuHamil = document.getElementById('btnTambahIbuHamil');
    const btnTambahPenimbangan = document.getElementById('btnTambahPenimbangan');
    const btnTambahImunisasi = document.getElementById('btnTambahImunisasi');
    const btnBuatLaporan = document.getElementById('btnBuatLaporan');
    
    if (btnTambahBalita) btnTambahBalita.addEventListener('click', tambahBalita);
    if (btnTambahIbuHamil) btnTambahIbuHamil.addEventListener('click', tambahIbuHamil);
    if (btnTambahPenimbangan) btnTambahPenimbangan.addEventListener('click', tambahPenimbangan);
    if (btnTambahImunisasi) btnTambahImunisasi.addEventListener('click', tambahImunisasi);
    if (btnBuatLaporan) btnBuatLaporan.addEventListener('click', buatLaporan);
    
    console.log('All event listeners initialized successfully');
});

console.log('SIPOSI-KIA JavaScript loaded successfully');