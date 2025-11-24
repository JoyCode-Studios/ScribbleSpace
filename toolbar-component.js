class ToolbarComponent extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.activeTool = 'pen';
    }

    connectedCallback() {
        this.render();
        this.shadowRoot.getElementById('pen-tool').addEventListener('click', () => this.setActiveTool('pen'));
        this.shadowRoot.getElementById('text-tool').addEventListener('click', () => this.setActiveTool('text'));
        this.shadowRoot.getElementById('share-btn').addEventListener('click', () => {
            this.dispatchEvent(new CustomEvent('share-clicked', { bubbles: true, composed: true }));
        });
    }

    setActiveTool(tool) {
        if (this.activeTool === tool) return;
        this.activeTool = tool;

        this.shadowRoot.querySelectorAll('.tool-btn').forEach(btn => btn.classList.remove('active'));
        this.shadowRoot.getElementById(`${tool}-tool`).classList.add('active');

        this.dispatchEvent(new CustomEvent('tool-changed', { 
            bubbles: true, 
            composed: true, 
            detail: { tool }
        }));
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                .toolbar {
                    padding: 0.5rem;
                    background-color: #f0f0f0;
                    border-bottom: 1px solid #ccc;
                    display: flex;
                    justify-content: space-between; /* Push share button to the right */
                    align-items: center;
                }
                .tool-group { display: flex; gap: 0.5rem; }
                button { padding: 8px 12px; border: 1px solid #ccc; border-radius: 4px; background-color: white; cursor: pointer; font-size: 1rem; }
                button.active { background-color: skyblue; color: white; border-color: skyblue; }
                #share-btn { background-color: #4CAF50; color: white; border-color: #4CAF50; }
            </style>
            <div class="toolbar">
                <div class="tool-group">
                    <button id="pen-tool" class="tool-btn active">Pen</button>
                    <button id="text-tool" class="tool-btn">Text</button>
                </div>
                <button id="share-btn">Share</button>
            </div>
        `;
    }
}

customElements.define('toolbar-component', ToolbarComponent);
