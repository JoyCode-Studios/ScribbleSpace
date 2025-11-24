const firestore = window.firebase.firestore();
const auth = window.firebase.auth();

class ShareComponent extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.boardId = this.getAttribute('board-id');
        this.boardDocRef = firestore.collection('whiteboards').doc(this.boardId);
        this.boardData = {};
    }

    connectedCallback() {
        this.render();
        this.fetchBoardData();
        this.shadowRoot.getElementById('privacy-toggle').addEventListener('change', (e) => this.updatePrivacy(e.target.checked));
    }

    fetchBoardData() {
        this.boardDocRef.onSnapshot(doc => {
            if (!doc.exists) return;
            this.boardData = doc.data();
            const isPublic = this.boardData.privacy === 'public_edit';
            const isOwner = this.boardData.ownerId === auth.currentUser?.uid;

            this.shadowRoot.getElementById('privacy-toggle').checked = isPublic;
            this.shadowRoot.getElementById('share-link').value = window.location.href;

            // Only the owner can change the privacy settings
            if (!isOwner) {
                this.shadowRoot.getElementById('privacy-toggle').disabled = true;
            }
        });
    }

    updatePrivacy(isPublic) {
        const newPrivacy = isPublic ? 'public_edit' : 'restricted';
        this.boardDocRef.update({ privacy: newPrivacy });
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                :host { display: block; background-color: #fff; padding: 1rem; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); max-width: 400px; }
                .share-header { font-weight: bold; margin-bottom: 1rem; }
                .share-link-container { margin-bottom: 1rem; }
                .share-link-container input { width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px; }
                .privacy-settings { display: flex; align-items: center; justify-content: space-between; }
                /* Simple toggle switch styles */
                .switch { position: relative; display: inline-block; width: 40px; height: 24px; }
                .switch input { opacity: 0; width: 0; height: 0; }
                .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #ccc; transition: .4s; border-radius: 24px; }
                .slider:before { position: absolute; content: ""; height: 16px; width: 16px; left: 4px; bottom: 4px; background-color: white; transition: .4s; border-radius: 50%; }
                input:checked + .slider { background-color: #2196F3; }
                input:checked + .slider:before { transform: translateX(16px); }
            </style>
            <div class="share-header">Share this Whiteboard</div>
            <div class="share-link-container">
                <label for="share-link">Link:</label>
                <input type="text" id="share-link" readonly>
            </div>
            <div class="privacy-settings">
                <span>Public (anyone with the link can edit)</span>
                <label class="switch">
                    <input type="checkbox" id="privacy-toggle">
                    <span class="slider"></span>
                </label>
            </div>
        `;
    }
}

customElements.define('share-component', ShareComponent);
