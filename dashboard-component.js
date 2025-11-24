const firestore = window.firebase.firestore();
const auth = window.firebase.auth();

class DashboardComponent extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.whiteboards = [];
    }

    connectedCallback() {
        this.render();
        this.fetchWhiteboards();

        this.shadowRoot.getElementById('new-board-btn').addEventListener('click', () => this.createNewBoard());
    }

    fetchWhiteboards() {
        const currentUser = auth.currentUser;
        if (!currentUser) return;

        firestore.collection('whiteboards').where('ownerId', '==', currentUser.uid)
            .onSnapshot(snapshot => {
                this.whiteboards = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                this.renderBoardList();
            });
    }

    renderBoardList() {
        const listElement = this.shadowRoot.getElementById('board-list');
        listElement.innerHTML = ''; // Clear existing list

        if (this.whiteboards.length === 0) {
            listElement.innerHTML = '<p>No whiteboards yet. Create one to get started!</p>';
            return;
        }

        this.whiteboards.forEach(board => {
            const listItem = document.createElement('a');
            listItem.className = 'board-card';
            listItem.href = `/#/board/${board.id}`;
            listItem.innerHTML = `
                <h3>${board.name || 'Untitled Whiteboard'}</h3>
                <p>Created: ${new Date(board.createdAt?.toDate()).toLocaleDateString()}</p>
            `;
            listElement.appendChild(listItem);
        });
    }

    createNewBoard() {
        const currentUser = auth.currentUser;
        if (!currentUser) return;

        firestore.collection('whiteboards').add({
            name: 'Untitled Whiteboard',
            ownerId: currentUser.uid,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            privacy: 'restricted' // 'restricted' or 'public_edit'
        }).then(docRef => {
            window.location.hash = `#/board/${docRef.id}`;
        });
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                .dashboard-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
                #new-board-btn { padding: 10px 15px; background-color: skyblue; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 1rem; }
                #board-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1rem; }
                .board-card { display: block; padding: 1.5rem; border: 1px solid #ccc; border-radius: 8px; text-decoration: none; color: inherit; background-color: white; box-shadow: 0 2px 5px rgba(0,0,0,0.05); transition: transform 0.2s, box-shadow 0.2s; }
                .board-card:hover { transform: translateY(-5px); box-shadow: 0 4px 10px rgba(0,0,0,0.1); }
                .board-card h3 { margin: 0 0 0.5rem 0; }
                .board-card p { margin: 0; color: #666; font-size: 0.9rem; }
            </style>
            <div class="dashboard-header">
                <h2>Your Whiteboards</h2>
                <button id="new-board-btn">+ New Board</button>
            </div>
            <div id="board-list">
                <p>Loading...</p>
            </div>
        `;
    }
}

customElements.define('dashboard-component', DashboardComponent);
