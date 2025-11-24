const auth = window.firebase.auth();
const GoogleAuthProvider = window.firebase.auth.GoogleAuthProvider;

class AuthComponent extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.user = null;
        this._onAuthStateChanged = this._onAuthStateChanged.bind(this);
    }

    connectedCallback() {
        auth.onAuthStateChanged(this._onAuthStateChanged);
        this.render();
    }

    _onAuthStateChanged(user) {
        this.user = user;
        this.render();
    }

    render() {
        if (this.user) {
            this.shadowRoot.innerHTML = `
                <style>
                    .container { text-align: right; padding: 1rem; background-color: #f0f0f0;}
                    .welcome { margin-right: 1em; }
                    button {
                        padding: 8px 16px;
                        border: none;
                        background-color: skyblue;
                        color: white;
                        border-radius: 4px;
                        cursor: pointer;
                    }
                    button:hover { background-color: #5cb8e6; }
                </style>
                <div class="container">
                    <span class="welcome">Welcome, ${this.user.displayName || this.user.email}!</span>
                    <button id="logout-btn">Logout</button>
                </div>
            `;
            this.shadowRoot.getElementById('logout-btn').addEventListener('click', () => auth.signOut());
        } else {
            this.shadowRoot.innerHTML = `
                <style>
                    .container {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        padding: 2rem;
                        background-color: #f9f9f9;
                        border-radius: 8px;
                        max-width: 400px;
                        margin: 2rem auto;
                        box-shadow: 0 4px 8px rgba(0,0,0,0.1);
                    }
                    .form-container {
                        width: 100%;
                    }
                    h3 { 
                        margin-top: 0; 
                        color: #333; 
                        text-align: center;
                        font-size: 1.5rem;
                        margin-bottom: 1.5rem;
                    }
                    input {
                        width: 100%;
                        padding: 10px;
                        margin-bottom: 1rem;
                        box-sizing: border-box;
                        border: 1px solid #ccc;
                        border-radius: 4px;
                    }
                    .buttons {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 10px;
                        margin-bottom: 1rem;
                    }
                    button {
                        width: 100%;
                        padding: 10px;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        background-color: skyblue;
                        color: white;
                        font-weight: bold;
                        transition: background-color 0.3s;
                    }
                    .google-btn { 
                        background-color: #db4437;
                        grid-column: 1 / -1;
                    }
                    button:hover { opacity: 0.9; }
                    .error { color: red; margin-top: 1rem; text-align: center; }
                </style>
                <div class="container">
                    <div class="form-container">
                        <h3>Create an Account or Sign In</h3>
                        <input type="email" id="email" placeholder="Email" required>
                        <input type="password" id="password" placeholder="Password" required>
                        <div class="buttons">
                            <button id="signup-btn">Sign Up</button>
                            <button id="login-btn">Log In</button>
                        </div>
                        <button id="google-btn" class="google-btn">Sign In with Google</button>
                        <div id="error-message" class="error"></div>
                    </div>
                </div>
            `;
            this._addAuthEventListeners();
        }
    }

    _addAuthEventListeners() {
        const shadow = this.shadowRoot;
        const emailInput = shadow.getElementById('email');
        const passwordInput = shadow.getElementById('password');
        const errorMessage = shadow.getElementById('error-message');

        shadow.getElementById('signup-btn').addEventListener('click', async () => {
            errorMessage.textContent = '';
            try {
                await auth.createUserWithEmailAndPassword(emailInput.value, passwordInput.value);
            } catch (error) {
                errorMessage.textContent = error.message;
            }
        });

        shadow.getElementById('login-btn').addEventListener('click', async () => {
            errorMessage.textContent = '';
            try {
                await auth.signInWithEmailAndPassword(emailInput.value, passwordInput.value);
            } catch (error) {
                errorMessage.textContent = error.message;
            }
        });

        shadow.getElementById('google-btn').addEventListener('click', async () => {
            errorMessage.textContent = '';
            const provider = new GoogleAuthProvider();
            try {
                await auth.signInWithPopup(provider);
            } catch (error) {
                errorMessage.textContent = error.message;
            }
        });
    }
}

customElements.define('auth-component', AuthComponent);