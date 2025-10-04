// Firebase Functions - Database Operations

// Wait for Firebase to be initialized
function waitForFirebase() {
    return new Promise((resolve, reject) => {
        const checkFirebase = () => {
            if (typeof firebase !== 'undefined' && auth && db) {
                resolve();
            } else {
                setTimeout(checkFirebase, 100);
            }
        };
        checkFirebase();
        
        // Timeout after 10 seconds
        setTimeout(() => {
            reject(new Error('Firebase initialization timeout'));
        }, 10000);
    });
}

// Authentication Functions
async function registerUser(username, email, password) {
    try {
        await waitForFirebase();
        
        // Check if username already exists
        const usernameQuery = await db.collection('users')
            .where('username', '==', username.toLowerCase())
            .get();
            
        if (!usernameQuery.empty) {
            throw new Error('Nome de usuário já existe');
        }
        
        // Create user with Firebase Auth
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Create user document in Firestore
        await db.collection('users').doc(user.uid).set({
            username: username.toLowerCase(),
            displayName: username,
            email: email,
            credits: 10, // Initial credits
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'active'
        });
        
        return { success: true, user: user };
    } catch (error) {
        console.error('Registration error:', error);
        return { success: false, error: error.message };
    }
}

async function loginUser(email, password) {
    try {
        await waitForFirebase();
        
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Update last login
        await db.collection('users').doc(user.uid).update({
            lastLogin: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        return { success: true, user: user };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, error: error.message };
    }
}

async function logoutUser() {
    try {
        await waitForFirebase();
        await auth.signOut();
        return { success: true };
    } catch (error) {
        console.error('Logout error:', error);
        return { success: false, error: error.message };
    }
}

// User Data Functions
async function getUserData(uid) {
    try {
        await waitForFirebase();
        
        const userDoc = await db.collection('users').doc(uid).get();
        if (userDoc.exists) {
            return { success: true, data: userDoc.data() };
        } else {
            return { success: false, error: 'Usuário não encontrado' };
        }
    } catch (error) {
        console.error('Get user data error:', error);
        return { success: false, error: error.message };
    }
}

async function updateUserCredits(uid, credits) {
    try {
        await waitForFirebase();
        
        await db.collection('users').doc(uid).update({
            credits: firebase.firestore.FieldValue.increment(credits)
        });
        
        return { success: true };
    } catch (error) {
        console.error('Update credits error:', error);
        return { success: false, error: error.message };
    }
}

// Message Functions
async function sendMessage(targetUsername, messageText) {
    try {
        await waitForFirebase();
        
        // Find target user by username
        const userQuery = await db.collection('users')
            .where('username', '==', targetUsername.toLowerCase())
            .get();
            
        if (userQuery.empty) {
            throw new Error('Usuário não encontrado');
        }
        
        const targetUser = userQuery.docs[0];
        const targetUserId = targetUser.id;
        const targetUserData = targetUser.data();
        
        // Generate clues
        const clues = generateMessageClues();
        
        // Create message document
        const messageData = {
            targetUserId: targetUserId,
            targetUsername: targetUserData.displayName,
            message: messageText,
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            revealed: false,
            clues: clues,
            read: false
        };
        
        await db.collection('messages').add(messageData);
        
        return { success: true };
    } catch (error) {
        console.error('Send message error:', error);
        return { success: false, error: error.message };
    }
}

async function getUserMessages(uid) {
    try {
        await waitForFirebase();
        
        const messagesQuery = await db.collection('messages')
            .where('targetUserId', '==', uid)
            .orderBy('timestamp', 'desc')
            .get();
            
        const messages = [];
        messagesQuery.forEach(doc => {
            messages.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        return { success: true, messages: messages };
    } catch (error) {
        console.error('Get messages error:', error);
        return { success: false, error: error.message };
    }
}

async function revealMessageClues(messageId, uid) {
    try {
        await waitForFirebase();
        
        // Check if user has enough credits
        const userData = await getUserData(uid);
        if (!userData.success || userData.data.credits < 5) {
            throw new Error('Créditos insuficientes');
        }
        
        // Update message to revealed
        await db.collection('messages').doc(messageId).update({
            revealed: true
        });
        
        // Deduct credits
        await updateUserCredits(uid, -5);
        
        return { success: true };
    } catch (error) {
        console.error('Reveal clues error:', error);
        return { success: false, error: error.message };
    }
}

// Admin Functions
async function getAllUsers() {
    try {
        await waitForFirebase();
        
        const usersQuery = await db.collection('users')
            .orderBy('createdAt', 'desc')
            .get();
            
        const users = [];
        usersQuery.forEach(doc => {
            users.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        return { success: true, users: users };
    } catch (error) {
        console.error('Get all users error:', error);
        return { success: false, error: error.message };
    }
}

async function getAllMessages() {
    try {
        await waitForFirebase();
        
        const messagesQuery = await db.collection('messages')
            .orderBy('timestamp', 'desc')
            .limit(100)
            .get();
            
        const messages = [];
        messagesQuery.forEach(doc => {
            messages.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        return { success: true, messages: messages };
    } catch (error) {
        console.error('Get all messages error:', error);
        return { success: false, error: error.message };
    }
}

async function addCreditsToUser(username, credits) {
    try {
        await waitForFirebase();
        
        // Find user by username
        const userQuery = await db.collection('users')
            .where('username', '==', username.toLowerCase())
            .get();
            
        if (userQuery.empty) {
            throw new Error('Usuário não encontrado');
        }
        
        const userDoc = userQuery.docs[0];
        await db.collection('users').doc(userDoc.id).update({
            credits: firebase.firestore.FieldValue.increment(credits)
        });
        
        return { success: true };
    } catch (error) {
        console.error('Add credits error:', error);
        return { success: false, error: error.message };
    }
}

async function removeCreditsFromUser(username, credits) {
    try {
        await waitForFirebase();
        
        // Find user by username
        const userQuery = await db.collection('users')
            .where('username', '==', username.toLowerCase())
            .get();
            
        if (userQuery.empty) {
            throw new Error('Usuário não encontrado');
        }
        
        const userDoc = userQuery.docs[0];
        const userData = userDoc.data();
        
        if (userData.credits < credits) {
            throw new Error('Usuário não possui créditos suficientes');
        }
        
        await db.collection('users').doc(userDoc.id).update({
            credits: firebase.firestore.FieldValue.increment(-credits)
        });
        
        return { success: true };
    } catch (error) {
        console.error('Remove credits error:', error);
        return { success: false, error: error.message };
    }
}

async function banUser(userId) {
    try {
        await waitForFirebase();
        
        await db.collection('users').doc(userId).update({
            status: 'banned'
        });
        
        return { success: true };
    } catch (error) {
        console.error('Ban user error:', error);
        return { success: false, error: error.message };
    }
}

async function unbanUser(userId) {
    try {
        await waitForFirebase();
        
        await db.collection('users').doc(userId).update({
            status: 'active'
        });
        
        return { success: true };
    } catch (error) {
        console.error('Unban user error:', error);
        return { success: false, error: error.message };
    }
}

// Utility Functions
function generateMessageClues() {
    const now = new Date();
    const timeClue = `Enviado às ${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    const devices = ['Desktop', 'Mobile', 'Tablet'];
    const deviceClue = `Dispositivo: ${devices[Math.floor(Math.random() * devices.length)]}`;
    
    const locations = ['São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Brasília', 'Salvador'];
    const locationClue = `Região: ${locations[Math.floor(Math.random() * locations.length)]}`;
    
    return {
        timeClue: timeClue,
        deviceClue: deviceClue,
        locationClue: locationClue
    };
}

function formatTimestamp(timestamp) {
    if (!timestamp) return 'Agora mesmo';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Agora mesmo';
    if (minutes < 60) return `${minutes} min atrás`;
    if (hours < 24) return `${hours}h atrás`;
    if (days < 7) return `${days}d atrás`;
    
    return date.toLocaleDateString('pt-BR');
}

// Real-time listeners
function listenToUserMessages(uid, callback) {
    if (!db) return null;
    
    return db.collection('messages')
        .where('targetUserId', '==', uid)
        .orderBy('timestamp', 'desc')
        .onSnapshot(snapshot => {
            const messages = [];
            snapshot.forEach(doc => {
                messages.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            callback(messages);
        }, error => {
            console.error('Messages listener error:', error);
        });
}

function listenToUserData(uid, callback) {
    if (!db) return null;
    
    return db.collection('users').doc(uid)
        .onSnapshot(doc => {
            if (doc.exists) {
                callback(doc.data());
            }
        }, error => {
            console.error('User data listener error:', error);
        });
}

// Auth state observer
function onAuthStateChanged(callback) {
    if (!auth) return;
    
    return auth.onAuthStateChanged(callback);
}
