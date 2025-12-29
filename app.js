/**
 * Main Application Logic
 * Handles Role Management and View Rendering
 */

const app = {
    currentUser: null,

    // Mock Data
    data: {
        patient: {
            name: "Alex Doe",
            id: "PT-2024-889",
            vitals: { hr: 72, bp: "120/80", ox: "98%" },
            appointments: [
                { date: "Oct 24, 10:00 AM", doctor: "Dr. Chen", dept: "Cardiology" }
            ]
        },
        doctor: {
            name: "Dr. Sarah Chen",
            dept: "Cardiology",
            patients: [
                { name: "Alex Doe", condition: "Stable", waitTime: "10m" },
                { name: "Sam Smith", condition: "Critical", waitTime: "2m" },
            ]
        }
    },

    init() {
        this.renderLogin();
    },

    login(role) {
        this.currentUser = { role: role, ...this.data[role] }; // Quick merge mock data
        this.renderDashboard();
    },

    logout() {
        this.currentUser = null;
        this.renderLogin();
    },

    renderLogin() {
        const template = document.getElementById('login-template');
        const appDiv = document.getElementById('app');
        appDiv.innerHTML = '';
        appDiv.appendChild(template.content.cloneNode(true));
    },

    renderDashboard() {
        const appDiv = document.getElementById('app');
        appDiv.innerHTML = `
            <div class="dashboard-layout fade-in">
                <aside class="sidebar">
                    <div class="brand-header" style="margin-bottom: 2rem;">
                         <h2 style="font-size: 1.5rem;">MediSmart</h2>
                    </div>
                    <nav>
                        <ul style="list-style: none; display: flex; flex-direction: column; gap: 1rem;">
                            <li><button class="nav-btn active">Dashboard</button></li>
                            ${this.currentUser.role === 'patient' ? '<li><button class="nav-btn">My Records</button></li>' : ''}
                            ${this.currentUser.role === 'doctor' ? '<li><button class="nav-btn">Schedule</button></li>' : ''}
                            <li style="margin-top: auto;"><button onclick="app.logout()" style="color: #ef4444; background: none; border: none; cursor: pointer;">Logout</button></li>
                        </ul>
                    </nav>
                </aside>
                <main class="main-content">
                    <header class="header-bar">
                        <h2>${this.capitalize(this.currentUser.role)} Portal</h2>
                        <div class="user-profile">
                            <span>Welcome, <strong>${this.currentUser.name || this.capitalize(this.currentUser.role)}</strong></span>
                            <div class="avatar">${this.currentUser.role[0].toUpperCase()}</div>
                        </div>
                    </header>
                    
                    ${this.getRoleContent()}
                </main>
            </div>
        `;

        // Initialize RAG Chat if patient
        if (this.currentUser.role === 'patient') {
            this.initChat();
        }
    },

    getRoleContent() {
        if (this.currentUser.role === 'patient') {
            return `
                <div class="card-grid">
                    <div class="glass-panel" style="padding: 1.5rem;">
                        <h3>❤️ Vitals (Live)</h3>
                        <div style="font-size: 2rem; font-weight: bold; margin-top: 1rem; color: var(--success);">${this.data.patient.vitals.hr} BPM</div>
                        <p style="color: var(--text-muted);">Normal Rhythm</p>
                    </div>
                    <div class="glass-panel" style="padding: 1.5rem;">
                        <h3>📅 Next Visit</h3>
                        <p style="margin-top: 1rem;">${this.data.patient.appointments[0].date}</p>
                        <small>${this.data.patient.appointments[0].doctor}</small>
                    </div>
                </div>

                <div class="glass-panel" style="grid-column: span 2;">
                    <div style="padding: 1.5rem; border-bottom: 1px solid var(--border);">
                        <h3>🤖 Smart Hospital Assistant (RAG Powered)</h3>
                        <p style="color: var(--text-muted); font-size: 0.9rem;">Ask about hospital policies, your symptoms, or departments.</p>
                    </div>
                    <div class="chat-interface">
                        <div class="chat-messages" id="chat-messages">
                            <div class="message bot">
                                Hello, Alex. I am the MediSmart AI. I have access to the hospital's knowledge base. How can I assist you today?
                            </div>
                        </div>
                        <div class="chat-input-area">
                            <input type="text" id="chat-input" placeholder="Type a question (e.g., 'What are the visiting hours?')">
                            <button class="send-btn" onclick="app.sendMessage()">→</button>
                        </div>
                    </div>
                </div>
            `;
        } else if (this.currentUser.role === 'doctor') {
            return `
                 <div class="card-grid">
                    <div class="glass-panel" style="padding: 1.5rem;">
                        <h3>👥 Waiting Room</h3>
                        <div style="margin-top: 1rem; display: flex; flex-direction: column; gap: 0.5rem;">
                            ${this.data.doctor.patients.map(p => `
                                <div style="display: flex; justify-content: space-between; padding: 0.5rem; background: rgba(255,255,255,0.05); border-radius: 8px;">
                                    <span>${p.name}</span>
                                    <span style="color: ${p.condition === 'Critical' ? '#ef4444' : '#22c55e'}">${p.condition}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                     <div class="glass-panel" style="padding: 1.5rem;">
                        <h3>📊 Department Stats</h3>
                        <p>Occupancy: 85%</p>
                        <p>Surgeries: 4 Today</p>
                    </div>
                </div>
            `;
        } else {
            return `
                <div class="glass-panel" style="padding: 2rem; text-align: center;">
                    <h3>Admin Dashboard</h3>
                    <p>System Status: All Systems Operational</p>
                    <p>Role management and Hospital analytics would go here.</p>
                </div>
            `;
        }
    },

    async sendMessage() {
        const input = document.getElementById('chat-input');
        const text = input.value.trim();
        if (!text) return;

        // User Message
        this.addMessage(text, 'user');
        input.value = '';

        // Bot Thinking
        const botMsgDiv = this.addMessage('Thinking...', 'bot');

        // RAG Call
        const response = await window.ragSystem.query(text);

        // Update Bot Message
        botMsgDiv.innerHTML = `
            ${response.answer}
            ${response.context ? `<div class="rag-context">Retrieved Context: ${response.context}</div>` : ''}
        `;
    },

    addMessage(text, sender) {
        const container = document.getElementById('chat-messages');
        const div = document.createElement('div');
        div.className = `message ${sender}`;
        div.innerText = text;
        container.appendChild(div);
        container.scrollTop = container.scrollHeight;
        return div;
    },

    initChat() {
        // Enable enter key to send
        const input = document.getElementById('chat-input');
        if (input) {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.sendMessage();
            });
        }
    },

    capitalize(s) {
        return s.charAt(0).toUpperCase() + s.slice(1);
    }
};

// Start
app.init();
