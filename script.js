// Main JavaScript File - Anonymous System

// Global variables
let currentUser = null;
let messagesListener = null;
let userDataListener = null;

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize the application
async function initializeApp() {
    try {
        // Wait for Firebase to be ready
        await waitForFirebase();
        
        // Set up auth state observer
        onAuthStateChanged((user) => {
            currentUser = user;
            handleAuthStateChange(user);
        });
        
        // Initialize page-specific functionality
        initializePage();
        
    } catch (error) {
        console.error('App initialization error:', error);
        showNotification('Erro ao inicializar aplicação', 'error');
    }
}

// Handle authentication state changes
function handleAuthStateChange(user) {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    if (user) {
        // User is signed in
        if (currentPage === 'login.html' || currentPage === 'register.html') {
            window.location.href = 'dashboard.html';
        }
    } else {
        // User is signed out
        if (currentPage === 'dashboard.html') {
            window.location.href = 'login.html';
        }
    }
}

// Initialize page-specific functionality
function initializePage() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    switch (currentPage) {
        case 'register.html':
            initializeRegisterPage();
            break;
        case 'login.html':
            initializeLoginPage();
            break;
        case 'dashboard.html':
            initializeDashboardPage();
            break;
        case 'mensagens.html':
            initializeMessagesPage();
            break;
        default:
            initializeIndexPage();
    }
}

// Index page initialization
function initializeIndexPage() {
    // Add smooth scrolling and animations
    const benefitCards = document.querySelectorAll('.benefit-card');
    
    // Intersection Observer for animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    });
    
    benefitCards.forEach(card => {
        observer.observe(card);
    });
}

// Register page initialization
function initializeRegisterPage() {
    const form = document.getElementById('registerForm');
    const inputs = form.querySelectorAll('input');
    
    // Real-time validation
    inputs.forEach(input => {
        input.addEventListener('input', () => validateField(input));
        input.addEventListener('blur', () => validateField(input));
    });
    
    // Form submission
    form.addEventListener('submit', handleRegisterSubmit);
}

// Login page initialization
function initializeLoginPage() {
    const form = document.getElementById('loginForm');
    const forgotPasswordLink = document.getElementById('forgotPassword');
    
    // Form submission
    form.addEventListener('submit', handleLoginSubmit);
    
    // Forgot password
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', handleForgotPassword);
    }
}

// Dashboard page initialization
function initializeDashboardPage() {
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    loadDashboardData();
    setupRealTimeListeners();
}

// Messages page initialization
function initializeMessagesPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const targetUsername = urlParams.get('user');
    
    if (!targetUsername) {
        showNotification('Usuário não especificado', 'error');
        setTimeout(() => window.location.href = 'index.html', 2000);
        return;
    }
    
    document.getElementById('targetUsername').textContent = targetUsername;
    
    const form = document.getElementById('messageForm');
    const textarea = document.getElementById('messageText');
    const charCount = document.getElementById('charCount');
    
    // Character counter
    textarea.addEventListener('input', () => {
        const count = textarea.value.length;
        charCount.textContent = count;
        
        if (count > 450) {
            charCount.style.color = '#ff6b6b';
        } else {
            charCount.style.color = '#cccccc';
        }
    });
    
    // Form submission
    form.addEventListener('submit', (e) => handleMessageSubmit(e, targetUsername));
}

// Form validation
function validateField(input) {
    const errorElement = document.getElementById(input.name + 'Error');
    let isValid = true;
    let errorMessage = '';
    
    switch (input.name) {
        case 'username':
            if (input.value.length < 3) {
                isValid = false;
                errorMessage = 'Nome de usuário deve ter pelo menos 3 caracteres';
            } else if (!/^[a-zA-Z0-9_]+$/.test(input.value)) {
                isValid = false;
                errorMessage = 'Apenas letras, números e underscore são permitidos';
            }
            break;
            
        case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(input.value)) {
                isValid = false;
                errorMessage = 'Email inválido';
            }
            break;
            
        case 'password':
            if (input.value.length < 6) {
                isValid = false;
                errorMessage = 'Senha deve ter pelo menos 6 caracteres';
            }
            break;
            
        case 'confirmPassword':
            const password = document.getElementById('password').value;
            if (input.value !== password) {
                isValid = false;
                errorMessage = 'Senhas não coincidem';
            }
            break;
    }
    
    if (errorElement) {
        errorElement.textContent = errorMessage;
        errorElement.style.display = errorMessage ? 'block' : 'none';
    }
    
    input.style.borderColor = isValid ? 'rgba(255, 215, 0, 0.3)' : '#ff6b6b';
    
    return isValid;
}

// Handle register form submission
async function handleRegisterSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const username = formData.get('username');
    const email = formData.get('email');
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');
    
    // Validate all fields
    const inputs = form.querySelectorAll('input');
    let isFormValid = true;
    
    inputs.forEach(input => {
        if (!validateField(input)) {
            isFormValid = false;
        }
    });
    
    if (!isFormValid) {
        showNotification('Por favor, corrija os erros no formulário', 'error');
        return;
    }
    
    // Show loading
    showLoadingOverlay('Criando sua conta...');
    
    try {
        const result = await registerUser(username, email, password);
        
        if (result.success) {
            hideLoadingOverlay();
            showSuccessModal('Conta criada com sucesso!', 'Redirecionando para o dashboard...');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2000);
        } else {
            hideLoadingOverlay();
            showNotification(result.error, 'error');
        }
    } catch (error) {
        hideLoadingOverlay();
        showNotification('Erro ao criar conta. Tente novamente.', 'error');
    }
}

// Handle login form submission
async function handleLoginSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const email = formData.get('email');
    const password = formData.get('password');
    
    // Show loading
    showLoadingOverlay('Fazendo login...');
    
    try {
        const result = await loginUser(email, password);
        
        if (result.success) {
            hideLoadingOverlay();
            showSuccessModal('Login realizado com sucesso!', 'Redirecionando para o dashboard...');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2000);
        } else {
            hideLoadingOverlay();
            showNotification(result.error, 'error');
        }
    } catch (error) {
        hideLoadingOverlay();
        showNotification('Erro ao fazer login. Tente novamente.', 'error');
    }
}

// Handle message form submission
async function handleMessageSubmit(e, targetUsername) {
    e.preventDefault();
    
    const form = e.target;
    const messageText = form.messageText.value.trim();
    
    if (!messageText) {
        showNotification('Digite uma mensagem', 'error');
        return;
    }
    
    if (messageText.length > 500) {
        showNotification('Mensagem muito longa (máximo 500 caracteres)', 'error');
        return;
    }
    
    // Show loading
    const submitBtn = document.getElementById('sendBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const spinner = submitBtn.querySelector('.loading-spinner');
    
    btnText.style.display = 'none';
    spinner.style.display = 'block';
    submitBtn.disabled = true;
    
    try {
        const result = await sendMessage(targetUsername, messageText);
        
        if (result.success) {
            showSuccessModal(
                'Mensagem enviada com sucesso!',
                'Sua mensagem anônima foi entregue'
            );
            form.reset();
            document.getElementById('charCount').textContent = '0';
        } else {
            showErrorModal('Erro ao enviar mensagem', result.error);
        }
    } catch (error) {
        showErrorModal('Erro ao enviar mensagem', 'Tente novamente mais tarde');
    } finally {
        btnText.style.display = 'block';
        spinner.style.display = 'none';
        submitBtn.disabled = false;
    }
}

// Load dashboard data
async function loadDashboardData() {
    if (!currentUser) return;
    
    try {
        // Load user data
        const userData = await getUserData(currentUser.uid);
        if (userData.success) {
            updateDashboardUI(userData.data);
        }
        
        // Load messages
        const messages = await getUserMessages(currentUser.uid);
        if (messages.success) {
            displayMessages(messages.messages);
        }
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showNotification('Erro ao carregar dados', 'error');
    }
}

// Setup real-time listeners
function setupRealTimeListeners() {
    if (!currentUser) return;
    
    // Listen to user data changes
    userDataListener = listenToUserData(currentUser.uid, (userData) => {
        updateDashboardUI(userData);
    });
    
    // Listen to messages changes
    messagesListener = listenToUserMessages(currentUser.uid, (messages) => {
        displayMessages(messages);
    });
}

// Update dashboard UI
function updateDashboardUI(userData) {
    const userNameElement = document.getElementById('userName');
    const userCreditsElement = document.getElementById('userCredits');
    const uniqueLinkElement = document.getElementById('uniqueLink');
    
    if (userNameElement) {
        userNameElement.textContent = userData.displayName || userData.username || 'Usuário';
    }
    
    if (userCreditsElement) {
        userCreditsElement.textContent = userData.credits || 0;
    }
    
    if (uniqueLinkElement) {
        const baseUrl = window.location.origin + window.location.pathname.replace('dashboard.html', '');
        const uniqueLink = `${baseUrl}mensagens.html?user=${userData.username}`;
        uniqueLinkElement.value = uniqueLink;
    }
}

// Display messages
function displayMessages(messages) {
    const messagesList = document.getElementById('messagesList');
    const totalMessagesElement = document.getElementById('totalMessages');
    const unreadMessagesElement = document.getElementById('unreadMessages');
    
    if (!messagesList) return;
    
    // Update stats
    if (totalMessagesElement) {
        totalMessagesElement.textContent = messages.length;
    }
    
    if (unreadMessagesElement) {
        const unreadCount = messages.filter(msg => !msg.read).length;
        unreadMessagesElement.textContent = unreadCount;
    }
    
    // Clear loading
    messagesList.innerHTML = '';
    
    if (messages.length === 0) {
        messagesList.innerHTML = `
            <div class="no-messages">
                <p>Você ainda não recebeu mensagens anônimas.</p>
                <p>Compartilhe seu link para começar a receber!</p>
            </div>
        `;
        return;
    }
    
    // Display messages
    messages.forEach(message => {
        const messageCard = createMessageCard(message);
        messagesList.appendChild(messageCard);
    });
}

// Create message card element
function createMessageCard(message) {
    const card = document.createElement('div');
    card.className = 'message-card';
    card.innerHTML = `
        <div class="message-header">
            <span class="message-date">${formatTimestamp(message.timestamp)}</span>
            ${!message.read ? '<span class="unread-badge">Nova</span>' : ''}
        </div>
        <div class="message-content">${escapeHtml(message.message)}</div>
        <div class="message-actions">
            <button class="btn btn-reveal" onclick="revealClues('${message.id}')" 
                    ${message.revealed ? 'disabled' : ''}>
                ${message.revealed ? 'Pistas Reveladas' : 'Revelar Pistas (5 créditos)'}
            </button>
        </div>
        ${message.revealed ? createCluesSection(message.clues) : ''}
    `;
    
    return card;
}

// Create clues section
function createCluesSection(clues) {
    return `
        <div class="clues-section">
            <div class="clue-item">
                <span class="clue-label">Horário:</span>
                <span class="clue-value">${clues.timeClue}</span>
            </div>
            <div class="clue-item">
                <span class="clue-label">Dispositivo:</span>
                <span class="clue-value">${clues.deviceClue}</span>
            </div>
            <div class="clue-item">
                <span class="clue-label">Localização:</span>
                <span class="clue-value">${clues.locationClue}</span>
            </div>
        </div>
    `;
}

// Reveal message clues
async function revealClues(messageId) {
    if (!currentUser) return;
    
    try {
        const result = await revealMessageClues(messageId, currentUser.uid);
        
        if (result.success) {
            showNotification('Pistas reveladas com sucesso!', 'success');
            // The real-time listener will update the UI
        } else {
            showNotification(result.error, 'error');
        }
    } catch (error) {
        showNotification('Erro ao revelar pistas', 'error');
    }
}

// Copy link functionality
function copyLink() {
    const linkInput = document.getElementById('uniqueLink');
    if (linkInput) {
        linkInput.select();
        linkInput.setSelectionRange(0, 99999); // For mobile devices
        
        try {
            document.execCommand('copy');
            showCopyModal();
        } catch (err) {
            // Fallback for modern browsers
            navigator.clipboard.writeText(linkInput.value).then(() => {
                showCopyModal();
            }).catch(() => {
                showNotification('Erro ao copiar link', 'error');
            });
        }
    }
}

// Credits modal functions
function openCreditsModal() {
    const modal = document.getElementById('creditsModal');
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeCreditsModal() {
    const modal = document.getElementById('creditsModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

function buyCredits(planId) {
    const plan = mercadoPagoPlans[planId];
    if (plan && plan.link) {
        window.open(plan.link, '_blank');
        closeCreditsModal();
    }
}

// Logout function
async function logout() {
    try {
        // Clean up listeners
        if (messagesListener) {
            messagesListener();
            messagesListener = null;
        }
        
        if (userDataListener) {
            userDataListener();
            userDataListener = null;
        }
        
        const result = await logoutUser();
        if (result.success) {
            window.location.href = 'index.html';
        }
    } catch (error) {
        console.error('Logout error:', error);
        window.location.href = 'index.html';
    }
}

// Forgot password handler
function handleForgotPassword(e) {
    e.preventDefault();
    
    const email = prompt('Digite seu email para recuperar a senha:');
    if (email) {
        // In a real app, you would send a password reset email
        showNotification('Funcionalidade em desenvolvimento', 'info');
    }
}

// Message page functions
function sendAnother() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.style.display = 'none';
    }
    
    // Clear form
    const form = document.getElementById('messageForm');
    if (form) {
        form.reset();
        document.getElementById('charCount').textContent = '0';
    }
}

function goHome() {
    window.location.href = 'index.html';
}

function closeErrorModal() {
    const modal = document.getElementById('errorModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// UI Helper functions
function showLoadingOverlay(message = 'Carregando...') {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.querySelector('p').textContent = message;
        overlay.style.display = 'flex';
    }
}

function hideLoadingOverlay() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.style.display = 'none';
    }
}

function showSuccessModal(title, message) {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.querySelector('h3').textContent = title;
        modal.querySelector('p').textContent = message;
        modal.style.display = 'flex';
        
        setTimeout(() => {
            modal.style.display = 'none';
        }, 3000);
    }
}

function showErrorModal(title, message) {
    const modal = document.getElementById('errorModal');
    if (modal) {
        modal.querySelector('h3').textContent = title;
        modal.querySelector('#errorMessage').textContent = message;
        modal.style.display = 'flex';
    }
}

function showCopyModal() {
    const modal = document.getElementById('copyModal');
    if (modal) {
        modal.style.display = 'flex';
        
        setTimeout(() => {
            modal.style.display = 'none';
        }, 2000);
    }
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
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

// Utility functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .no-messages {
        text-align: center;
        padding: 40px 20px;
        color: #cccccc;
    }
    
    .unread-badge {
        background: #FFD700;
        color: #000000;
        padding: 2px 8px;
        border-radius: 10px;
        font-size: 0.75rem;
        font-weight: 600;
    }
`;
document.head.appendChild(style);

// Close modals when clicking outside
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Escape key closes modals
    if (e.key === 'Escape') {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (modal.style.display === 'flex') {
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        });
    }
});
