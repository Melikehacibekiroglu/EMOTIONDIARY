
export function openAIPanel() {
    const panel = document.getElementById("ai-panel");
    if (panel) {
        panel.classList.add("open");
    }
}

export function closeAIPanel() {
    const panel = document.getElementById("ai-panel");
    if (panel) {
        panel.classList.remove("open");
    }
}

export function appendUserMessage(text) {
    const area = document.querySelector(".ai-messages");
    if (!area) return;
    const div = document.createElement("div");
    div.className = "ai-bubble user";
    div.textContent = text;
    area.appendChild(div);
    area.scrollTop = area.scrollHeight;
}

export function appendBotMessage(text) {
    const area = document.querySelector(".ai-messages");
    if (!area) return;
    const div = document.createElement("div");
    div.className = "ai-bubble bot";
    div.textContent = text;
    area.appendChild(div);
    area.scrollTop = area.scrollHeight;
}

export class AIAssistant {
    constructor() {
        this.panel = document.getElementById('ai-panel');
        this.chatHistory = document.querySelector('.ai-messages');
        this.input = document.getElementById('ai-input');
        this.sendBtn = document.getElementById('ai-send');
        this.clearBtn = document.getElementById('ai-clear-btn');
        this.closeBtn = document.getElementById('ai-close-btn');
        this.sentimentIndicator = document.getElementById('ai-sentiment-indicator');

        this.history = []; // Stores conversation history
        this.isTyping = false;
        this.apiBase = 'http://localhost:5073'; // Adjust if needed

        this.initEvents();
    }

    initEvents() {
        // Send Message
        if (this.sendBtn) {
            this.sendBtn.addEventListener('click', () => this.sendMessage());
        }
        if (this.input) {
            this.input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.sendMessage();
            });
        }

        // Clear Chat
        if (this.clearBtn) {
            this.clearBtn.addEventListener('click', () => this.clearChat());
        }
    }

    clearChat() {
        if (!this.chatHistory) return;
        this.chatHistory.innerHTML = `
            <div class="ai-bubble bot">
                Bugün nasıl hissediyorsun? Yazmana yardımcı olabilirim.
            </div>
        `;
        this.history = [];
        this.hideSentiment();
    }

    async sendMessage(messageText = null) {
        if (!this.input) return;
        const text = messageText || this.input.value.trim();
        if (!text || this.isTyping) return;

        // Add User Message
        appendUserMessage(text);
        if (!messageText) this.input.value = '';
        this.history.push({ role: 'user', content: text });

        // Show Typing
        this.showTyping();

        try {
            const response = await this.fetchAIResponse(text);

            this.hideTyping();

            if (response && response.reply) {
                appendBotMessage(response.reply);
                this.history.push({ role: 'assistant', content: response.reply });

                if (response.sentiment) {
                    this.updateSentiment(response.sentiment, response.score);
                }
            } else {
                appendBotMessage('Üzgünüm, şu an cevap veremiyorum.');
            }

        } catch (error) {
            console.error('AI Error:', error);
            this.hideTyping();
            appendBotMessage('Bir hata oluştu. Lütfen tekrar dene.');
        }
    }

    async fetchAIResponse(message) {
        const token = localStorage.getItem('authToken');

        const res = await fetch(`${this.apiBase}/api/aichat/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                message: message,
                history: this.history
            })
        });

        if (!res.ok) throw new Error('API Error');
        return await res.json();
    }

    showTyping() {
        if (!this.chatHistory) return;
        this.isTyping = true;
        const typingDiv = document.createElement('div');
        typingDiv.id = 'ai-typing';
        typingDiv.className = 'ai-bubble bot';
        typingDiv.innerHTML = `
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
        this.chatHistory.appendChild(typingDiv);
        this.chatHistory.scrollTop = this.chatHistory.scrollHeight;
    }

    hideTyping() {
        this.isTyping = false;
        const typingDiv = document.getElementById('ai-typing');
        if (typingDiv) typingDiv.remove();
    }

    updateSentiment(sentiment, score) {
        if (!this.sentimentIndicator) return;
        this.sentimentIndicator.classList.remove('hidden');
        const dot = this.sentimentIndicator.querySelector('span:first-child');
        const text = this.sentimentIndicator.querySelector('span:last-child');

        let color = 'bg-gray-400';
        let label = 'Nötr';

        if (sentiment === 'positive') {
            color = 'bg-green-500';
            label = 'Pozitif';
        } else if (sentiment === 'negative') {
            color = 'bg-red-500';
            label = 'Negatif';
        }

        if (dot) dot.className = `w-2 h-2 rounded-full ${color}`;
        if (text) text.textContent = `${label} (${score ? score.toFixed(2) : '0.00'})`;
    }

    hideSentiment() {
        if (this.sentimentIndicator) {
            this.sentimentIndicator.classList.add('hidden');
        }
    }
}
