const firestore = window.firebase.firestore();
const auth = window.firebase.auth();

// Simple debounce function to limit the rate of Firestore updates
function debounce(func, wait) {
    let timeout;
    return function(...args) {
        const context = this;
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(context, args), wait);
    };
}

class WhiteboardCanvas extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.drawing = false;
        this.activeTool = 'pen';
        this.currentPath = [];
        this.otherUsers = {}; // To store data about other users
        this.updateCursorPosition = debounce(this.updateCursorPosition.bind(this), 100); // Debounce Firestore writes
    }

    static get observedAttributes() {
        return ['board-id'];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (name === 'board-id' && newValue) {
            this.boardId = newValue;
            this.initializeCollections();
            this.loadContent();
            this.setupPresence();
        }
    }

    initializeCollections() {
        const boardRef = firestore.collection('whiteboards').doc(this.boardId);
        this.pathsCollection = boardRef.collection('paths');
        this.textsCollection = boardRef.collection('texts');
        this.presenceCollection = boardRef.collection('presence');
    }

    connectedCallback() {
        this.render();
        this.canvas = this.shadowRoot.querySelector('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.textContainer = this.shadowRoot.querySelector('.text-container');
        this.cursorsContainer = this.shadowRoot.querySelector('#cursors-container');

        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        document.addEventListener('tool-changed', (e) => this.activeTool = e.detail.tool);

        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', () => this.handleMouseUp());
        this.canvas.addEventListener('mouseleave', () => this.handleMouseLeave());
        this.canvas.addEventListener('mouseenter', (e) => this.handleMouseEnter(e));
    }
    
    render() {
        this.shadowRoot.innerHTML = `
            <style>
                :host { position: relative; display: block; width: 100%; height: 100%; }
                canvas { display: block; background-color: #ffffff; }
                .text-container, #cursors-container { position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; }
                .text-box { position: absolute; min-width: 20px; padding: 5px; font-family: sans-serif; font-size: 16px; border: 1px dashed #ccc; cursor: text; pointer-events: all; }
                .text-box:focus { border: 1px solid skyblue; outline: none; }
                .user-cursor { position: absolute; width: 10px; height: 10px; background-color: red; border-radius: 50%; transition: top 0.05s, left 0.05s; }
                 .user-cursor .cursor-label { background-color: black; color: white; padding: 2px 5px; border-radius: 3px; font-size: 12px; white-space: nowrap; position: absolute; top: 15px; left: 15px; }
            </style>
            <canvas></canvas>
            <div class="text-container"></div>
            <div id="cursors-container"></div>
        `;
    }

    // --- Real-time Presence & Cursors ---
    setupPresence() {
        const uid = auth.currentUser.uid;
        const presenceDocRef = this.presenceCollection.doc(uid);

        // Set initial presence and use onDisconnect to clean up
        presenceDocRef.set({ name: auth.currentUser.displayName || 'Anonymous', online: true });
        presenceDocRef.onDisconnect().delete();

        // Listen for other users' presence changes
        this.presenceCollection.onSnapshot(snapshot => {
            snapshot.docChanges().forEach(change => {
                const doc = change.doc;
                if (doc.id === uid) return; // Ignore our own presence doc

                if (change.type === 'removed' || !doc.data().online) {
                    this.removeUserCursor(doc.id);
                    delete this.otherUsers[doc.id];
                    return;
                }

                this.otherUsers[doc.id] = doc.data();
                this.updateUserCursor(doc.id, doc.data());
            });
        });
    }
    
    updateCursorPosition(x, y) {
        const uid = auth.currentUser.uid;
        this.presenceCollection.doc(uid).update({ cursor: { x, y } });
    }
    
    updateUserCursor(userId, userData) {
        if (!userData.cursor) return;
        let cursorEl = this.shadowRoot.querySelector(`#cursor-${userId}`);
        if (!cursorEl) {
            cursorEl = document.createElement('div');
            cursorEl.id = `cursor-${userId}`;
            cursorEl.className = 'user-cursor';
            const label = document.createElement('div');
            label.className = 'cursor-label';
            label.textContent = userData.name;
            cursorEl.appendChild(label);
            this.cursorsContainer.appendChild(cursorEl);
        }
        cursorEl.style.left = `${userData.cursor.x}px`;
        cursorEl.style.top = `${userData.cursor.y}px`;
    }
    
    removeUserCursor(userId) {
        const cursorEl = this.shadowRoot.querySelector(`#cursor-${userId}`);
        if (cursorEl) {
            cursorEl.remove();
        }
    }

    // --- Content Loading & Saving (Existing Code) ---
    async loadContent() { /* ... existing code ... */ }
    drawPath(points) { /* ... existing code ... */ }
    addTextElement(id, data) { /* ... existing code ... */ }

    // --- Event Handlers (Updated) ---
    handleMouseDown(e) {
        if (this.activeTool === 'pen') {
            this.drawing = true;
            const point = { x: e.offsetX, y: e.offsetY };
            this.currentPath.push(point);
            this.ctx.beginPath();
            this.ctx.moveTo(point.x, point.y);
        } else if (this.activeTool === 'text') {
            this.createText(e.offsetX, e.offsetY);
        }
    }

    handleMouseMove(e) {
        this.updateCursorPosition(e.offsetX, e.offsetY); // Broadcast cursor position
        if (this.activeTool === 'pen' && this.drawing) {
            const point = { x: e.offsetX, y: e.offsetY };
            this.currentPath.push(point);
            this.ctx.lineTo(point.x, point.y);
            this.ctx.stroke();
        }
    }
    
    handleMouseLeave() {
        if (this.drawing) this.handleMouseUp();
        const uid = auth.currentUser.uid;
        this.presenceCollection.doc(uid).update({ online: false });
    }
    
    handleMouseEnter(e) {
        const uid = auth.currentUser.uid;
        this.presenceCollection.doc(uid).update({ online: true, cursor: {x: e.offsetX, y: e.offsetY } });
    }

    handleMouseUp() {
        if (this.activeTool === 'pen' && this.drawing) {
            this.drawing = false;
            if (this.currentPath.length > 1) {
                this.pathsCollection.add({ points: this.currentPath, author: auth.currentUser.uid });
            }
            this.currentPath = [];
        }
    }
    
    createText(x, y) {
        this.textsCollection.add({ text: 'Type here...', x: x, y: y, author: auth.currentUser.uid });
    }

    // --- Utility Methods (Existing Code) ---
    resizeCanvas() { /* ... existing code ... */ }
    clearCanvas() { /* ... existing code ... */ }
}

customElements.define('whiteboard-canvas', WhiteboardCanvas);
