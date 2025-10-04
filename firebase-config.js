// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyDKB2ip_7s1UN2Cj1lu1hkp0WoLBpRdq8I",
    authDomain: "anonymous-707e4.firebaseapp.com",
    projectId: "anonymous-707e4",
    storageBucket: "anonymous-707e4.firebasestorage.app",
    messagingSenderId: "998622563951",
    appId: "1:998622563951:web:56c413dc8dd21d8e1c479a",
    measurementId: "G-0J6NKPSPV3"
};

// Mercado Pago Plans Configuration
const mercadoPagoPlans = {
    plan1: { 
        credits: 50, 
        price: "R$ 9,90", 
        link: "https://mpago.la/1234567" 
    },
    plan2: { 
        credits: 120, 
        price: "R$ 19,90", 
        link: "https://mpago.la/2345678" 
    },
    plan3: { 
        credits: 250, 
        price: "R$ 34,90", 
        link: "https://mpago.la/3456789" 
    },
    plan4: { 
        credits: 500, 
        price: "R$ 59,90", 
        link: "https://mpago.la/4567890" 
    },
    plan5: { 
        credits: 1000, 
        price: "R$ 99,90", 
        link: "https://mpago.la/5678901" 
    }
};

// Initialize Firebase (will be loaded from CDN)
let app, auth, db;

// Firebase initialization function
function initializeFirebase() {
    try {
        // Check if Firebase is loaded
        if (typeof firebase === 'undefined') {
            console.error('Firebase SDK not loaded');
            return false;
        }

        // Initialize Firebase
        app = firebase.initializeApp(firebaseConfig);
        auth = firebase.auth();
        db = firebase.firestore();

        // Enable offline persistence
        db.enablePersistence().catch((err) => {
            if (err.code == 'failed-precondition') {
                console.warn('Multiple tabs open, persistence can only be enabled in one tab at a time.');
            } else if (err.code == 'unimplemented') {
                console.warn('The current browser does not support all of the features required to enable persistence');
            }
        });

        console.log('Firebase initialized successfully');
        return true;
    } catch (error) {
        console.error('Error initializing Firebase:', error);
        return false;
    }
}

// Load Firebase SDK dynamically
function loadFirebaseSDK() {
    return new Promise((resolve, reject) => {
        // Check if Firebase is already loaded
        if (typeof firebase !== 'undefined') {
            resolve();
            return;
        }

        // Create script elements for Firebase SDK
        const scripts = [
            'https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js',
            'https://www.gstatic.com/firebasejs/9.23.0/firebase-auth-compat.js',
            'https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore-compat.js'
        ];

        let loadedScripts = 0;
        const totalScripts = scripts.length;

        scripts.forEach(src => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = () => {
                loadedScripts++;
                if (loadedScripts === totalScripts) {
                    // All scripts loaded, initialize Firebase
                    setTimeout(() => {
                        if (initializeFirebase()) {
                            resolve();
                        } else {
                            reject(new Error('Failed to initialize Firebase'));
                        }
                    }, 100);
                }
            };
            script.onerror = () => {
                reject(new Error(`Failed to load Firebase script: ${src}`));
            };
            document.head.appendChild(script);
        });
    });
}

// Auto-load Firebase when this script is loaded
document.addEventListener('DOMContentLoaded', () => {
    loadFirebaseSDK().catch(error => {
        console.error('Failed to load Firebase SDK:', error);
        // Show user-friendly error message
        showError('Erro ao carregar Firebase. Verifique sua conexão com a internet.');
    });
});

// Utility function to show errors
function showError(message) {
    // Create error notification
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(255, 0, 0, 0.9);
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        z-index: 10000;
        max-width: 300px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
    `;
    errorDiv.textContent = message;
    
    document.body.appendChild(errorDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.parentNode.removeChild(errorDiv);
        }
    }, 5000);
}

// Export configuration for use in other files
window.firebaseConfig = firebaseConfig;
window.mercadoPagoPlans = mercadoPagoPlans;
