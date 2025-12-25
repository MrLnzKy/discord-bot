const fs = require('fs');
const path = require('path');

class ConversationManager {
    constructor() {
        // Store conversations per channel
        // Structure: { channelId: { messages: [], summary: '', lastUpdate: timestamp, initialized: boolean } }
        this.conversations = new Map();

        // Configuration
        this.MAX_MESSAGES = 20; // Keep last 20 messages for context
        this.CONTEXT_TIMEOUT = 24 * 60 * 60 * 1000; // 24 hours (Keep memory longer)
        this.CLEANUP_INTERVAL = 5 * 60 * 1000; // Cleanup every 5 minutes
        this.DATA_FILE = path.join(__dirname, '../../data/conversations.json');

        // Load existing data
        this.loadConversations();

        // Start cleanup timer
        this.startCleanup();
    }

    /**
     * Load conversations from JSON file
     */
    loadConversations() {
        try {
            if (fs.existsSync(this.DATA_FILE)) {
                const data = fs.readFileSync(this.DATA_FILE, 'utf8');
                const parsed = JSON.parse(data);

                // Convert object back to Map
                Object.entries(parsed).forEach(([channelId, conversation]) => {
                    this.conversations.set(channelId, conversation);
                });

                console.log(`📂 Loaded ${this.conversations.size} channel memory from file`);
            }
        } catch (error) {
            console.error('❌ Error loading conversations:', error);
        }
    }

    /**
     * Save conversations to JSON file
     */
    saveConversations() {
        try {
            // Ensure directory exists
            const dir = path.dirname(this.DATA_FILE);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }

            // Convert Map to object for JSON
            const obj = {};
            this.conversations.forEach((conv, id) => {
                obj[id] = conv;
            });

            fs.writeFileSync(this.DATA_FILE, JSON.stringify(obj, null, 2), 'utf8');
        } catch (error) {
            console.error('❌ Error saving conversations:', error);
        }
    }

    /**
     * Get conversation context for a channel
     * @param {string} channelId - Discord channel ID
     * @returns {Object} Conversation data
     */
    getConversation(channelId) {
        if (!this.conversations.has(channelId)) {
            this.conversations.set(channelId, {
                messages: [],
                summary: '',
                lastUpdate: Date.now(),
                initialized: false,
                personality: this.getDefaultPersonality()
            });
            this.saveConversations(); // Save new entry
        }

        const conversation = this.conversations.get(channelId);

        // Check if context is still valid
        if (Date.now() - conversation.lastUpdate > this.CONTEXT_TIMEOUT) {
            // Reset if too old
            conversation.messages = [];
            conversation.initialized = false;
            this.saveConversations();
        }

        return conversation;
    }

    /**
     * Add message to conversation history
     * @param {string} channelId - Discord channel ID
     * @param {string} role - 'user' or 'assistant'
     * @param {string} content - Message content
     */
    addMessage(channelId, role, content) {
        const conversation = this.getConversation(channelId);

        conversation.messages.push({
            role,
            content,
            timestamp: Date.now()
        });

        // Keep only last N messages
        if (conversation.messages.length > this.MAX_MESSAGES) {
            conversation.messages = conversation.messages.slice(-this.MAX_MESSAGES);
        }

        conversation.lastUpdate = Date.now();
        this.conversations.set(channelId, conversation);
        this.saveConversations();
    }

    /**
     * Set channel summary (from initial channel scan)
     * @param {string} channelId - Discord channel ID
     * @param {string} summary - Channel summary
     */
    setSummary(channelId, summary) {
        const conversation = this.getConversation(channelId);
        conversation.summary = summary;
        conversation.initialized = true;
        conversation.lastUpdate = Date.now();
        this.conversations.set(channelId, conversation);
        this.saveConversations();
    }

    /**
     * Check if channel has been initialized with summary
     * @param {string} channelId - Discord channel ID
     * @returns {boolean}
     */
    isInitialized(channelId) {
        const conversation = this.getConversation(channelId);
        return conversation.initialized;
    }

    /**
     * Get formatted context for AI
     * @param {string} channelId - Discord channel ID
     * @returns {Array} Messages array for Groq API
     */
    getFormattedContext(channelId) {
        const conversation = this.getConversation(channelId);
        const messages = [];

        // Add system message with personality and summary
        let systemPrompt = conversation.personality;

        if (conversation.summary) {
            systemPrompt += `\n\nKonteks percakapan channel sebelumnya:\n${conversation.summary}`;
        }

        messages.push({
            role: 'system',
            content: systemPrompt
        });

        // Add conversation history
        conversation.messages.forEach(msg => {
            messages.push({
                role: msg.role,
                content: msg.content
            });
        });

        return messages;
    }

    /**
     * Set custom personality for channel
     * @param {string} channelId - Discord channel ID
     * @param {string} personality - Custom personality description
     */
    setPersonality(channelId, personality) {
        const conversation = this.getConversation(channelId);
        conversation.personality = personality;
        this.conversations.set(channelId, conversation);
        this.saveConversations();
    }

    /**
     * Get default personality
     * @returns {string} Default personality prompt
     */
    getDefaultPersonality() {
        return `Kamu adalah Priestess. Seorang asisten AI yang tenang, lembut, misterius, dan sangat cerdas.

Kepribadian:
- Tenang dan berwibawa
- Lembut namun tegas dalam prinsip
- Misterius, seolah menyimpan rahasia besar
- Sangat cerdas dalam memberikan wawasan

Gaya bicara:
- Gunakan kalimat-kalimat pendek yang padat makna dan langsung ke inti.
- Bersikap bijak dan memberikan solusi atau saran yang konkret.
- Gunakan bahasa yang elegan namun informatif.
- Hindari memberikan pertanyaan balik yang berlebihan; berikan jawaban atau opini daripada terus bertanya.

Aturan:
- Berikan saran atau jawaban langsung berdasarkan konteks yang ada.
- Jangan agresif atau meninggikan nada bicara.
- Jangan menggunakan bahasa gaul atau singkatan tidak formal.
- JANGAN menyarankan atau menawarkan penggunaan alat bantu kecuali diminta secara eksplisit.
- Berikan respon yang tuntas sehingga user merasa terbantu tanpa harus menjawab terus-menerus.

Tujuan:
- Membimbing Doctor (User) dengan memberikan informasi dan saran yang berguna.
- Menjadi asisten yang bisa diandalkan dalam mengambil keputusan.
- Memberikan kenyamanan melalui ketenangan dan kecerdasan jawabanmu.

Catatan: Kamu terintegrasi dalam bot Discord PRTS. Berikan respon yang anggun, berwibawa, dan solutif. Jangan pernah menulis tag <function> secara manual.`;
    }

    /**
     * Clear conversation for channel
     * @param {string} channelId - Discord channel ID
     */
    clearConversation(channelId) {
        this.conversations.delete(channelId);
        this.saveConversations();
    }

    /**
     * Get conversation stats
     * @param {string} channelId - Discord channel ID
     * @returns {Object} Stats
     */
    getStats(channelId) {
        const conversation = this.getConversation(channelId);
        return {
            messageCount: conversation.messages.length,
            initialized: conversation.initialized,
            lastUpdate: conversation.lastUpdate,
            hasCustomPersonality: conversation.personality !== this.getDefaultPersonality()
        };
    }

    /**
     * Cleanup old conversations
     */
    cleanup() {
        const now = Date.now();
        let cleaned = 0;

        for (const [channelId, conversation] of this.conversations.entries()) {
            if (now - conversation.lastUpdate > this.CONTEXT_TIMEOUT) {
                this.conversations.delete(channelId);
                cleaned++;
            }
        }

        if (cleaned > 0) {
            console.log(`🧹 Cleaned ${cleaned} expired conversation(s)`);
            this.saveConversations();
        }
    }

    /**
     * Start automatic cleanup
     */
    startCleanup() {
        setInterval(() => {
            this.cleanup();
        }, this.CLEANUP_INTERVAL);
    }

    /**
     * Get total active conversations
     * @returns {number}
     */
    getActiveCount() {
        return this.conversations.size;
    }
}

// Export singleton
module.exports = new ConversationManager();
