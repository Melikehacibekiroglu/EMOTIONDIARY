import { openAIPanel, closeAIPanel, AIAssistant, appendUserMessage, appendBotMessage } from "./ai.js";

let initializationPromise = null;

async function loadAIPanel() {
    const container = document.getElementById("ai-container");
    if (!container) return;

    // If panel already exists, don't reload
    if (document.getElementById("ai-panel")) return;

    try {
        const response = await fetch("./components/ai-panel.html");
        if (!response.ok) throw new Error("Failed to load AI Panel HTML");
        const html = await response.text();
        container.innerHTML = html;
    } catch (error) {
        console.error("Error loading AI panel:", error);
    }
}

export function initAI() {
    if (initializationPromise) return initializationPromise;

    initializationPromise = (async () => {
        await loadAIPanel();

        // Initialize the class logic
        if (AIAssistant && !window.aiAssistant) {
            window.aiAssistant = new AIAssistant();
            console.log('AI Assistant Initialized');
        }

        // Expose helpers
        window.openAIPanel = openAIPanel;
        window.closeAIPanel = closeAIPanel;
        window.appendUserMessage = appendUserMessage;
        window.appendBotMessage = appendBotMessage;

        // Toggle butonu (Desktop & Mobile)
        const toggleBtns = ['ai-toggle-btn', 'ai-toggle-btn-mobile'];

        toggleBtns.forEach(id => {
            const btn = document.getElementById(id);
            if (btn) {
                // Clone to remove old listeners if any
                const newBtn = btn.cloneNode(true);
                btn.parentNode.replaceChild(newBtn, btn);

                newBtn.addEventListener("click", (e) => {
                    e.preventDefault();
                    // Close mobile menu if open
                    const sidebar = document.getElementById('mobile-sidebar');
                    const overlay = document.getElementById('mobile-menu-overlay');
                    if (sidebar && !sidebar.classList.contains('translate-x-full')) {
                        sidebar.classList.add('translate-x-full');
                        overlay.classList.add('hidden', 'opacity-0');
                        document.body.style.overflow = '';
                    }

                    openAIPanel();
                });
            }
        });

        // Panel içindeki close-btn
        const closeBtn = document.querySelector("#ai-panel .close-btn");
        if (closeBtn) {
            closeBtn.addEventListener("click", closeAIPanel);
        }

        // ESC ile kapatma
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") closeAIPanel();
        });

        return window.aiAssistant;
    })();

    return initializationPromise;
}

// Expose to window for legacy support if needed, though module usage is preferred
window.initAI = initAI;