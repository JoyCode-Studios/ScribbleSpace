const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const firestore = firebase.firestore();

import './auth-component.js';
import './whiteboard-canvas.js';
import './toolbar-component.js';
import './dashboard-component.js';
import './share-component.js';

const appContainer = document.getElementById('app');

auth.onAuthStateChanged(user => {
    if (user) {
        window.addEventListener('hashchange', handleRouting);
        handleRouting(); 
    } else {
        renderAuthUI();
    }
});

function handleRouting() {
    const hash = window.location.hash;
    if (hash.startsWith('#/board/')) {
        const boardId = hash.substring(8);
        renderWhiteboard(boardId);
    } else {
        renderDashboard();
    }
}

function renderAuthUI() {
    appContainer.innerHTML = '<auth-component></auth-component>';
}

function renderDashboard() {
    appContainer.innerHTML = '<dashboard-component></dashboard-component>';
}

function renderWhiteboard(boardId) {
    appContainer.innerHTML = `
        <toolbar-component></toolbar-component>
        <div class="whiteboard-container"></div>
        <div id="share-modal" class="modal-overlay" style="display: none;">
            <div class="modal-content"></div>
        </div>
    `;
    const whiteboardContainer = appContainer.querySelector('.whiteboard-container');
    const whiteboard = document.createElement('whiteboard-canvas');
    whiteboard.setAttribute('board-id', boardId);
    whiteboardContainer.appendChild(whiteboard);

    const shareModal = appContainer.querySelector('#share-modal');
    const shareModalContent = shareModal.querySelector('.modal-content');

    // Handle opening the share modal
    appContainer.addEventListener('share-clicked', () => {
        shareModalContent.innerHTML = `<share-component board-id="${boardId}"></share-component>`;
        shareModal.style.display = 'flex';
    });

    // Handle closing the modal when clicking the overlay
    shareModal.addEventListener('click', (e) => {
        if (e.target === shareModal) {
            shareModal.style.display = 'none';
        }
    });
}
