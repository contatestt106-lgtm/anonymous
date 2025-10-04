// Admin Script - Administrative Panel Functions

// Admin credentials
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

// Global admin variables
let adminLoggedIn = false;
let allUsers = [];
let allMessages = [];
let currentSection = 'dashboard';

// Initialize admin panel
document.addEventListener('DOMContentLoaded', function() {
    initializeAdminPanel();
});

// Initialize admin panel
function initializeAdminPanel() {
    // Check if already logged in (session storage)
    const adminSession = sessionStorage.getItem('adminLoggedIn');
    if (adminSession === 'true') {
        adminLoggedIn = true;
        showAdminDashboard();
        loadAdminData();
    } else {
        showAdminLogin();
    }
    
    // Setup event listeners
    setupAdminEventListeners();
}

// Setup event listeners
function setupAdminEventListeners() {
    // Login form
    const loginForm = document.getElementById('adminLoginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleAdminLogin);
    }
    
    // Credits forms
    const addCreditsForm = document.getElementById('addCreditsForm');
    if (addCreditsForm) {
        addCreditsForm.addEventListener('submit', handleAddCredits);
    }
    
    const removeCreditsForm = document.getElementById('removeCreditsForm');
    if (removeCreditsForm) {
        removeCreditsForm.addEventListener('submit', handleRemoveCredits);
    }
    
    // Search functionality
    const userSearch = document.getElementById('userSearch');
    if (userSearch) {
        userSearch.addEventListener('input', debounce(searchUsers, 300));
    }
    
    // Filter functionality
    const messageFilter = document.getElementById('messageFilter');
    if (messageFilter) {
        messageFilter.addEventListener('change', filterMessages);
    }
}

// Handle admin login
function handleAdminLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;
    const errorElement = document.getElementById('loginError');
    
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        adminLoggedIn = true;
        sessionStorage.setItem('adminLoggedIn', 'true');
        showAdminDashboard();
        loadAdminData();
        errorElement.textContent = '';
    } else {
        errorElement.textContent = 'Credenciais inválidas';
        errorElement.style.display = 'block';
    }
}

// Show admin login screen
function showAdminLogin() {
    document.getElementById('adminLogin').style.display = 'flex';
    document.getElementById('adminDashboard').style.display = 'none';
}

// Show admin dashboard
function showAdminDashboard() {
    document.getElementById('adminLogin').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
}

// Admin logout
function adminLogout() {
    adminLoggedIn = false;
    sessionStorage.removeItem('adminLoggedIn');
    showAdminLogin();
    
    // Clear forms
    document.getElementById('adminUsername').value = '';
    document.getElementById('adminPassword').value = '';
}

// Show admin section
function showSection(sectionName) {
    // Hide all sections
    const sections = document.querySelectorAll('.admin-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from nav buttons
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(sectionName + 'Section');
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Add active class to clicked nav button
    const activeBtn = document.querySelector(`[onclick="showSection('${sectionName}')"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
    
    currentSection = sectionName;
    
    // Load section-specific data
    switch (sectionName) {
        case 'users':
            loadUsersData();
            break;
        case 'messages':
            loadMessagesData();
            break;
        case 'credits':
            // Credits section is already loaded
            break;
        default:
            loadDashboardStats();
    }
}

// Load admin data
async function loadAdminData() {
    if (!adminLoggedIn) return;
    
    try {
        // Wait for Firebase to be ready
        await waitForFirebase();
        
        // Load all data
        await Promise.all([
            loadDashboardStats(),
            loadUsersData(),
            loadMessagesData()
        ]);
        
    } catch (error) {
        console.error('Error loading admin data:', error);
        showAdminNotification('Erro ao carregar dados administrativos', 'error');
    }
}

// Load dashboard statistics
async function loadDashboardStats() {
    try {
        const [usersResult, messagesResult] = await Promise.all([
            getAllUsers(),
            getAllMessages()
        ]);
        
        if (usersResult.success) {
            allUsers = usersResult.users;
            updateDashboardStats(usersResult.users, messagesResult.success ? messagesResult.messages : []);
        }
        
        if (messagesResult.success) {
            allMessages = messagesResult.messages;
        }
        
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

// Update dashboard statistics
function updateDashboardStats(users, messages) {
    // Total users
    const totalUsersElement = document.getElementById('totalUsersCount');
    if (totalUsersElement) {
        totalUsersElement.textContent = users.length;
    }
    
    // Total messages
    const totalMessagesElement = document.getElementById('totalMessagesCount');
    if (totalMessagesElement) {
        totalMessagesElement.textContent = messages.length;
    }
    
    // Total credits distributed
    const totalCredits = users.reduce((sum, user) => sum + (user.credits || 0), 0);
    const totalCreditsElement = document.getElementById('totalCreditsCount');
    if (totalCreditsElement) {
        totalCreditsElement.textContent = totalCredits;
    }
    
    // Active users (logged in last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const activeUsers = users.filter(user => {
        if (!user.lastLogin) return false;
        const lastLogin = user.lastLogin.toDate ? user.lastLogin.toDate() : new Date(user.lastLogin);
        return lastLogin > sevenDaysAgo;
    });
    
    const activeUsersElement = document.getElementById('activeUsersCount');
    if (activeUsersElement) {
        activeUsersElement.textContent = activeUsers.length;
    }
}

// Load users data
async function loadUsersData() {
    if (currentSection !== 'users') return;
    
    const tableBody = document.getElementById('usersTableBody');
    if (!tableBody) return;
    
    try {
        if (allUsers.length === 0) {
            const result = await getAllUsers();
            if (result.success) {
                allUsers = result.users;
            }
        }
        
        displayUsersTable(allUsers);
        
    } catch (error) {
        console.error('Error loading users data:', error);
        tableBody.innerHTML = '<tr><td colspan="7" class="loading-row">Erro ao carregar usuários</td></tr>';
    }
}

// Display users table
function displayUsersTable(users) {
    const tableBody = document.getElementById('usersTableBody');
    if (!tableBody) return;
    
    if (users.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" class="loading-row">Nenhum usuário encontrado</td></tr>';
        return;
    }
    
    tableBody.innerHTML = '';
    
    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${escapeHtml(user.displayName || user.username)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td>${user.credits || 0}</td>
            <td>${formatAdminDate(user.createdAt)}</td>
            <td>${formatAdminDate(user.lastLogin)}</td>
            <td>
                <span class="user-status ${user.status || 'active'}">
                    ${user.status === 'banned' ? 'Banido' : 'Ativo'}
                </span>
            </td>
            <td>
                <button class="action-btn view" onclick="viewUser('${user.id}')">Ver</button>
                <button class="action-btn edit" onclick="editUserCredits('${user.id}')">Editar</button>
                <button class="action-btn ban" onclick="toggleUserBan('${user.id}', '${user.status || 'active'}')">
                    ${user.status === 'banned' ? 'Desbanir' : 'Banir'}
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Load messages data
async function loadMessagesData() {
    if (currentSection !== 'messages') return;
    
    const messagesContainer = document.getElementById('adminMessagesList');
    if (!messagesContainer) return;
    
    try {
        if (allMessages.length === 0) {
            const result = await getAllMessages();
            if (result.success) {
                allMessages = result.messages;
            }
        }
        
        displayMessagesAdmin(allMessages);
        
    } catch (error) {
        console.error('Error loading messages data:', error);
        messagesContainer.innerHTML = '<div class="loading-messages">Erro ao carregar mensagens</div>';
    }
}

// Display admin messages
function displayMessagesAdmin(messages) {
    const messagesContainer = document.getElementById('adminMessagesList');
    if (!messagesContainer) return;
    
    if (messages.length === 0) {
        messagesContainer.innerHTML = '<div class="loading-messages">Nenhuma mensagem encontrada</div>';
        return;
    }
    
    messagesContainer.innerHTML = '';
    
    messages.forEach(message => {
        const messageCard = document.createElement('div');
        messageCard.className = 'admin-message-card';
        messageCard.innerHTML = `
            <div class="message-meta">
                <div>
                    <span class="message-from">Anônimo</span>
                    <span class="message-to">→ ${escapeHtml(message.targetUsername)}</span>
                </div>
                <span class="message-timestamp">${formatAdminDate(message.timestamp)}</span>
            </div>
            <div class="admin-message-content">
                ${escapeHtml(message.message)}
            </div>
            <div class="message-actions">
                <button class="action-btn view" onclick="viewMessageDetails('${message.id}')">Detalhes</button>
                ${message.revealed ? '<span class="revealed-badge">Pistas Reveladas</span>' : ''}
            </div>
        `;
        messagesContainer.appendChild(messageCard);
    });
}

// Search users
function searchUsers() {
    const searchTerm = document.getElementById('userSearch').value.toLowerCase();
    
    if (!searchTerm) {
        displayUsersTable(allUsers);
        return;
    }
    
    const filteredUsers = allUsers.filter(user => {
        return (user.username && user.username.toLowerCase().includes(searchTerm)) ||
               (user.displayName && user.displayName.toLowerCase().includes(searchTerm)) ||
               (user.email && user.email.toLowerCase().includes(searchTerm));
    });
    
    displayUsersTable(filteredUsers);
}

// Filter messages
function filterMessages() {
    const filterValue = document.getElementById('messageFilter').value;
    let filteredMessages = [...allMessages];
    
    const now = new Date();
    
    switch (filterValue) {
        case 'today':
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            filteredMessages = allMessages.filter(message => {
                const messageDate = message.timestamp.toDate ? message.timestamp.toDate() : new Date(message.timestamp);
                return messageDate >= today;
            });
            break;
            
        case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            filteredMessages = allMessages.filter(message => {
                const messageDate = message.timestamp.toDate ? message.timestamp.toDate() : new Date(message.timestamp);
                return messageDate >= weekAgo;
            });
            break;
            
        case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            filteredMessages = allMessages.filter(message => {
                const messageDate = message.timestamp.toDate ? message.timestamp.toDate() : new Date(message.timestamp);
                return messageDate >= monthAgo;
            });
            break;
            
        default:
            // Show all messages
            break;
    }
    
    displayMessagesAdmin(filteredMessages);
}

// Handle add credits
async function handleAddCredits(e) {
    e.preventDefault();
    
    const username = document.getElementById('creditUsername').value.trim();
    const amount = parseInt(document.getElementById('creditAmount').value);
    
    if (!username || !amount || amount <= 0) {
        showAdminNotification('Preencha todos os campos corretamente', 'error');
        return;
    }
    
    try {
        const result = await addCreditsToUser(username, amount);
        
        if (result.success) {
            showAdminNotification(`${amount} créditos adicionados para ${username}`, 'success');
            document.getElementById('addCreditsForm').reset();
            
            // Refresh data
            await loadAdminData();
        } else {
            showAdminNotification(result.error, 'error');
        }
    } catch (error) {
        showAdminNotification('Erro ao adicionar créditos', 'error');
    }
}

// Handle remove credits
async function handleRemoveCredits(e) {
    e.preventDefault();
    
    const username = document.getElementById('removeUsername').value.trim();
    const amount = parseInt(document.getElementById('removeAmount').value);
    
    if (!username || !amount || amount <= 0) {
        showAdminNotification('Preencha todos os campos corretamente', 'error');
        return;
    }
    
    try {
        const result = await removeCreditsFromUser(username, amount);
        
        if (result.success) {
            showAdminNotification(`${amount} créditos removidos de ${username}`, 'success');
            document.getElementById('removeCreditsForm').reset();
            
            // Refresh data
            await loadAdminData();
        } else {
            showAdminNotification(result.error, 'error');
        }
    } catch (error) {
        showAdminNotification('Erro ao remover créditos', 'error');
    }
}

// View user details
function viewUser(userId) {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    
    const modal = document.getElementById('userModal');
    const modalBody = document.getElementById('userModalBody');
    
    modalBody.innerHTML = `
        <div class="user-details">
            <h4>Informações do Usuário</h4>
            <p><strong>Username:</strong> ${escapeHtml(user.username)}</p>
            <p><strong>Nome de Exibição:</strong> ${escapeHtml(user.displayName || user.username)}</p>
            <p><strong>Email:</strong> ${escapeHtml(user.email)}</p>
            <p><strong>Créditos:</strong> ${user.credits || 0}</p>
            <p><strong>Status:</strong> ${user.status === 'banned' ? 'Banido' : 'Ativo'}</p>
            <p><strong>Cadastro:</strong> ${formatAdminDate(user.createdAt)}</p>
            <p><strong>Último Login:</strong> ${formatAdminDate(user.lastLogin)}</p>
            
            <h4>Estatísticas</h4>
            <p><strong>Mensagens Recebidas:</strong> ${countUserMessages(userId)}</p>
            <p><strong>Link Único:</strong> mensagens.html?user=${user.username}</p>
        </div>
    `;
    
    modal.style.display = 'flex';
}

// Edit user credits
function editUserCredits(userId) {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    
    const newCredits = prompt(`Créditos atuais: ${user.credits || 0}\nDigite a nova quantidade de créditos:`);
    
    if (newCredits !== null && !isNaN(newCredits)) {
        const creditsToAdd = parseInt(newCredits) - (user.credits || 0);
        
        if (creditsToAdd !== 0) {
            if (creditsToAdd > 0) {
                addCreditsToUser(user.username, creditsToAdd).then(result => {
                    if (result.success) {
                        showAdminNotification('Créditos atualizados com sucesso', 'success');
                        loadAdminData();
                    } else {
                        showAdminNotification(result.error, 'error');
                    }
                });
            } else {
                removeCreditsFromUser(user.username, Math.abs(creditsToAdd)).then(result => {
                    if (result.success) {
                        showAdminNotification('Créditos atualizados com sucesso', 'success');
                        loadAdminData();
                    } else {
                        showAdminNotification(result.error, 'error');
                    }
                });
            }
        }
    }
}

// Toggle user ban
function toggleUserBan(userId, currentStatus) {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    
    const action = currentStatus === 'banned' ? 'desbanir' : 'banir';
    const confirmMessage = `Tem certeza que deseja ${action} o usuário ${user.username}?`;
    
    showConfirmModal(confirmMessage, async () => {
        try {
            const result = currentStatus === 'banned' ? 
                await unbanUser(userId) : 
                await banUser(userId);
            
            if (result.success) {
                showAdminNotification(`Usuário ${action === 'banir' ? 'banido' : 'desbanido'} com sucesso`, 'success');
                await loadAdminData();
            } else {
                showAdminNotification(result.error, 'error');
            }
        } catch (error) {
            showAdminNotification(`Erro ao ${action} usuário`, 'error');
        }
    });
}

// View message details
function viewMessageDetails(messageId) {
    const message = allMessages.find(m => m.id === messageId);
    if (!message) return;
    
    const modal = document.getElementById('userModal');
    const modalBody = document.getElementById('userModalBody');
    
    modalBody.innerHTML = `
        <div class="message-details">
            <h4>Detalhes da Mensagem</h4>
            <p><strong>Para:</strong> ${escapeHtml(message.targetUsername)}</p>
            <p><strong>Data:</strong> ${formatAdminDate(message.timestamp)}</p>
            <p><strong>Status:</strong> ${message.revealed ? 'Pistas Reveladas' : 'Não Revelada'}</p>
            
            <h4>Conteúdo</h4>
            <div class="message-content-preview">
                ${escapeHtml(message.message)}
            </div>
            
            ${message.revealed && message.clues ? `
                <h4>Pistas Reveladas</h4>
                <p><strong>Horário:</strong> ${message.clues.timeClue}</p>
                <p><strong>Dispositivo:</strong> ${message.clues.deviceClue}</p>
                <p><strong>Localização:</strong> ${message.clues.locationClue}</p>
            ` : ''}
        </div>
    `;
    
    modal.style.display = 'flex';
}

// Close user modal
function closeUserModal() {
    const modal = document.getElementById('userModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Show confirm modal
function showConfirmModal(message, onConfirm) {
    const modal = document.getElementById('confirmModal');
    const messageElement = document.getElementById('confirmMessage');
    const confirmBtn = document.getElementById('confirmBtn');
    
    if (modal && messageElement && confirmBtn) {
        messageElement.textContent = message;
        
        // Remove previous event listeners
        const newConfirmBtn = confirmBtn.cloneNode(true);
        confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
        
        // Add new event listener
        newConfirmBtn.addEventListener('click', () => {
            onConfirm();
            closeConfirmModal();
        });
        
        modal.style.display = 'flex';
    }
}

// Close confirm modal
function closeConfirmModal() {
    const modal = document.getElementById('confirmModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Utility functions
function formatAdminDate(timestamp) {
    if (!timestamp) return 'N/A';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('pt-BR');
}

function countUserMessages(userId) {
    return allMessages.filter(message => message.targetUserId === userId).length;
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showAdminNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `admin-notification admin-notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 10px;
        color: white;
        z-index: 10000;
        max-width: 300px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        animation: slideIn 0.3s ease;
    `;
    
    // Set background color based on type
    switch (type) {
        case 'success':
            notification.style.background = 'rgba(46, 204, 113, 0.9)';
            break;
        case 'error':
            notification.style.background = 'rgba(231, 76, 60, 0.9)';
            break;
        case 'warning':
            notification.style.background = 'rgba(241, 196, 15, 0.9)';
            break;
        default:
            notification.style.background = 'rgba(52, 152, 219, 0.9)';
    }
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }
    }, 5000);
}

// Close modals when clicking outside
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
});

// Add CSS for message content preview
const adminStyle = document.createElement('style');
adminStyle.textContent = `
    .message-content-preview {
        background: rgba(0, 0, 0, 0.3);
        padding: 15px;
        border-radius: 8px;
        border-left: 3px solid #FFD700;
        margin: 10px 0;
        white-space: pre-wrap;
        word-wrap: break-word;
    }
    
    .user-details h4,
    .message-details h4 {
        color: #FFD700;
        margin: 20px 0 10px 0;
        font-size: 1.1rem;
    }
    
    .user-details h4:first-child,
    .message-details h4:first-child {
        margin-top: 0;
    }
    
    .revealed-badge {
        background: rgba(46, 204, 113, 0.2);
        color: #2ecc71;
        padding: 4px 8px;
        border-radius: 10px;
        font-size: 0.75rem;
        border: 1px solid rgba(46, 204, 113, 0.3);
    }
`;
document.head.appendChild(adminStyle);
