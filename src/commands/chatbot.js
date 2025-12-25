const { EmbedBuilder } = require("discord.js");
const Groq = require("groq-sdk");
const os = require("os");
const conversationManager = require("../features/chatbot/conversationManager");

// Initialize Groq
let groq = null;

if (process.env.GROQ_API_KEY) {
    groq = new Groq({
        apiKey: process.env.GROQ_API_KEY,
    });
}

// Global stats to track Groq rate limits
let latestGroqStats = {
    limitRequests: "N/A",
    limitTokens: "N/A",
    remainingRequests: "N/A",
    remainingTokens: "N/A",
    resetRequests: "N/A",
    resetTokens: "N/A"
};

/**
 * Update Groq stats from response headers
 * @param {Response} response 
 */
function updateGroqStats(response) {
    if (!response || !response.headers) return;

    try {
        const h = response.headers;

        // Helper to extract header value (handles both Headers object and plain object)
        const getH = (name) => {
            if (typeof h.get === 'function') return h.get(name);
            return h[name] || h[name.toLowerCase()];
        };

        const reqs = getH('x-ratelimit-remaining-requests');
        if (reqs) {
            latestGroqStats = {
                limitRequests: getH('x-ratelimit-limit-requests') || latestGroqStats.limitRequests,
                limitTokens: getH('x-ratelimit-limit-tokens') || latestGroqStats.limitTokens,
                remainingRequests: reqs || latestGroqStats.remainingRequests,
                remainingTokens: getH('x-ratelimit-remaining-tokens') || latestGroqStats.remainingTokens,
                resetRequests: getH('x-ratelimit-reset-requests') || latestGroqStats.resetRequests,
                resetTokens: getH('x-ratelimit-reset-tokens') || latestGroqStats.resetTokens
            };
            console.log(`📊 Groq Rate Limits Updated: ${latestGroqStats.remainingRequests} requests remaining.`);
        }
    } catch (error) {
        console.error("❌ Error parsing Groq headers:", error);
    }
}

// Cooldown system (per user)
const userCooldowns = new Map();
const COOLDOWN_TIME = 3000; // 3 seconds per user

// Import required modules for function calling
const reminderManager = require("../features/reminder/reminderManager");
const { scheduleReminder } = require("../features/reminder/reminderScheduler");
const { parseWaktu } = require("../features/reminder/reminderParser");

// Define available tools for AI function calling
const AVAILABLE_TOOLS = [
    {
        type: "function",
        function: {
            name: "create_reminder",
            description: "PENTING: HANYA gunakan fungsi ini jika user SECARA EKSPLISIT meminta diingatkan atau meminta dibuatkan reminder. JANGAN PERNAH menawarkan atau menyarankan penggunaan fungsi ini jika tidak diminta secara langsung oleh user.",
            parameters: {
                type: "object",
                properties: {
                    waktu: {
                        type: "string",
                        description: "Waktu reminder. Format: 'YYYY-MM-DD HH:mm' untuk tanggal+jam lengkap, 'YYYY-MM-DD' untuk tanggal saja (jam 00:00), atau 'HH:mm' untuk jam hari ini. Contoh: '2025-12-25 15:00', '2025-12-25', '15:00'"
                    },
                    pesan: {
                        type: "string",
                        description: "Pesan reminder yang akan ditampilkan saat reminder muncul"
                    }
                },
                required: ["waktu", "pesan"]
            }
        }
    },
    {
        type: "function",
        function: {
            name: "calculator",
            description: "Hitung ekspresi matematika sederhana (tambah, kurang, kali, bagi).",
            parameters: {
                type: "object",
                properties: {
                    expression: {
                        type: "string",
                        description: "Ekspresi matematika yang akan dihitung, contoh: '15 * 8', '100 / 4', '50 + 25'"
                    }
                },
                required: ["expression"]
            }
        }
    },
    {
        type: "function",
        function: {
            name: "search_google",
            description: "Cari informasi di Google untuk pertanyaan yang membutuhkan data terbaru atau info spesifik.",
            parameters: {
                type: "object",
                properties: {
                    query: {
                        type: "string",
                        description: "Kata kunci pencarian"
                    }
                },
                required: ["query"]
            }
        }
    }
];

module.exports = {
    /**
     * Main chat function
     * @param {Message} message - Discord message object
     * @param {string} input - User input text
     */
    async chat(message, input) {
        try {
            // Check if API key exists
            if (!process.env.GROQ_API_KEY || !groq) {
                return message.reply({
                    embeds: [
                        {
                            color: 0xff0000,
                            title: "❌ API Key Tidak Ditemukan",
                            description:
                                "Fitur chatbot memerlukan Groq API key.\n\n" +
                                "**Setup:**\n" +
                                "1. Dapatkan API key di https://console.groq.com\n" +
                                "2. Tambahkan `GROQ_API_KEY=gsk_...` di file .env\n" +
                                "3. Restart bot",
                        },
                    ],
                });
            }

            // Check cooldown
            const userId = message.author.id;
            const now = Date.now();

            if (userCooldowns.has(userId)) {
                const expirationTime = userCooldowns.get(userId) + COOLDOWN_TIME;

                if (now < expirationTime) {
                    const timeLeft = Math.round((expirationTime - now) / 1000);
                    return message.reply({
                        embeds: [
                            {
                                color: 0xffa500,
                                title: "⏰ Cooldown",
                                description: `Tunggu **${timeLeft} detik** sebelum chat lagi.`,
                            },
                        ],
                    });
                }
            }

            // Set cooldown
            userCooldowns.set(userId, now);
            setTimeout(() => userCooldowns.delete(userId), COOLDOWN_TIME);

            const channelId = message.channel.id;
            const stats = conversationManager.getStats(channelId);
            const SIX_HOURS = 6 * 60 * 60 * 1000;
            const isIdleTooLong = (Date.now() - stats.lastUpdate) > SIX_HOURS;

            // Check if channel needs initialization OR refresh context after 6 hours idle
            if (!stats.initialized || isIdleTooLong) {
                // Show loading message
                const loadingMsgText = !stats.initialized
                    ? "Sebentar ya, aku sedang membaca konteks percakapan channel ini untuk pertama kali..."
                    : "Sudah agak lama ya kita tidak berbincang. Sebentar, aku baca dulu apa yang terjadi di channel ini akhir-akhir ini...";

                const loadingMsg = await message.reply({
                    embeds: [
                        {
                            color: 0xffa500,
                            title: !stats.initialized ? "🔍 Mengenal Channel..." : "🔄 Memperbarui Konteks...",
                            description: loadingMsgText,
                        },
                    ],
                });

                try {
                    // Fetch and summarize channel
                    const summary = await this.summarizeChannel(message.channel);

                    if (isIdleTooLong) {
                        // Clear old conversation history if it's a refresh after long idle
                        conversationManager.clearConversation(channelId);
                    }

                    conversationManager.setSummary(channelId, summary);

                    await loadingMsg.delete();
                } catch (error) {
                    console.error("Error summarizing/initializing channel:", error);
                    // Continue without summary if it fails
                    if (!stats.initialized) {
                        conversationManager.setSummary(channelId, "");
                    }
                    await loadingMsg.delete();
                }
            }

            // Validate and sanitize input
            const sanitizedInput = this.sanitizeInput(input);

            if (!sanitizedInput || sanitizedInput.length === 0) {
                return message.reply({
                    embeds: [
                        {
                            color: 0xffa500,
                            title: "❓ Pesan Kosong",
                            description: "Mau ngobrol tentang apa nih?",
                        },
                    ],
                });
            }

            if (sanitizedInput.length > 500) {
                return message.reply({
                    embeds: [
                        {
                            color: 0xffa500,
                            title: "📏 Pesan Terlalu Panjang",
                            description: "Pesan maksimal 500 karakter ya. Coba dipersingkat!",
                        },
                    ],
                });
            }

            // Add user message to context
            conversationManager.addMessage(channelId, "user", sanitizedInput);

            // Get context for AI (already includes the message above)
            const messages = conversationManager.getFormattedContext(channelId);

            // Show typing indicator
            await message.channel.sendTyping();

            // Call Groq API with tools enabled using withResponse to get headers
            const { data: chatCompletion, response: rawResponse } = await groq.chat.completions.create({
                messages: messages,
                model: "llama-3.3-70b-versatile", // Stable model with tool support
                temperature: 0,
                max_tokens: 500,
                tools: AVAILABLE_TOOLS,
                tool_choice: "auto" // Let AI decide when to use tools
            }).withResponse();

            updateGroqStats(rawResponse);
            const response = chatCompletion.choices[0];

            // Check if AI wants to call a function
            if (response.finish_reason === 'tool_calls' && response.message.tool_calls) {
                console.log('🔧 AI requesting tool calls:', response.message.tool_calls);

                // Execute all tool calls
                const toolResults = [];
                for (const toolCall of response.message.tool_calls) {
                    try {
                        const result = await this.handleToolCall(message, toolCall);
                        toolResults.push({
                            tool_call_id: toolCall.id,
                            role: "tool",
                            name: toolCall.function.name,
                            content: result
                        });
                    } catch (error) {
                        console.error(`Error executing ${toolCall.function.name}:`, error);
                        toolResults.push({
                            tool_call_id: toolCall.id,
                            role: "tool",
                            name: toolCall.function.name,
                            content: `Error: ${error.message}`
                        });
                    }
                }

                // Add AI's tool call message and tool results to context
                messages.push(response.message);
                messages.push(...toolResults);

                // Get final response from AI after tool execution
                const { data: finalResponse, response: finalRawResponse } = await groq.chat.completions.create({
                    messages: messages,
                    model: "llama-3.3-70b-versatile",
                    temperature: 0,
                    max_tokens: 400,
                }).withResponse();

                updateGroqStats(finalRawResponse);

                const finalText = finalResponse.choices[0]?.message?.content || "Selesai!";
                conversationManager.addMessage(channelId, "assistant", finalText);
                return message.reply(finalText);
            }

            // No tool call, just regular response
            const regularResponse = response.message?.content || "Maaf, aku tidak bisa merespon saat ini.";

            // Add assistant response to context
            conversationManager.addMessage(channelId, "assistant", regularResponse);

            // Reply with plain text (natural conversation)
            return message.reply(regularResponse);
        } catch (error) {
            console.error("Error in chatbot:", error);

            let errorMsg = "❌ Terjadi Error";
            let troubleshoot = "";

            if (error.message && error.message.includes("API key")) {
                errorMsg = "❌ API Key Tidak Valid";
                troubleshoot =
                    "**Solusi:**\n" +
                    "1. Generate key baru: https://console.groq.com\n" +
                    "2. Update di .env: `GROQ_API_KEY=gsk_...`\n" +
                    "3. Restart bot";
            } else if (
                error.message &&
                (error.message.includes("429") || error.message.includes("rate limit"))
            ) {
                errorMsg = "⏱️ Rate Limit Exceeded";
                troubleshoot =
                    "**Free tier limit:** 30 requests/minute\n\n" +
                    "Tunggu sebentar lalu coba lagi.";
            } else if (error.message && error.message.includes("timeout")) {
                errorMsg = "⏱️ Timeout";
                troubleshoot = "AI response terlalu lama. Coba lagi ya!";
            }

            const developerId = process.env.DEVELOPER_ID || "400604664447500290";

            // Send DM to developer
            try {
                const dev = await message.client.users.fetch(developerId);
                await dev.send(`🤖 **PRTS Chatbot Error**\n**Channel:** <#${message.channel.id}>\n**User:** ${message.author.tag}\n**Input:** ${message.content.slice(0, 200)}\n**Log Title:** ${errorMsg}\n**Error:** ${error.message}`);
            } catch (dmErr) {
                console.error("Failed to send chatbot error DM:", dmErr);
            }

            return message.reply({
                content: `<@${developerId}>, ada masalah pada sistem chatbot!`,
                embeds: [
                    {
                        color: 0xff0000,
                        title: errorMsg,
                        description: troubleshoot || "Error tidak diketahui.",
                    },
                ],
            });
        }
    },

    /**
     * Handle tool calls from AI
     * @param {Message} message - Discord message object  
     * @param {Object} toolCall - Tool call from Groq API
     * @returns {Promise<string>} Result of tool execution
     */
    async handleToolCall(message, toolCall) {
        const functionName = toolCall.function.name;
        const args = JSON.parse(toolCall.function.arguments);

        console.log(`🔧 Executing function: ${functionName}`, args);

        try {
            switch (functionName) {
                case 'create_reminder':
                    return await this.executeCreateReminder(message, args);

                case 'calculator':
                    return await this.executeCalculator(args);

                case 'search_google':
                    return await this.executeSearch_Google(message, args);

                default:
                    return `Function ${functionName} tidak tersedia`;
            }
        } catch (error) {
            console.error(`❌ Error executing ${functionName}:`, error);

            // Tag developer on error and send DM
            const developerId = process.env.DEVELOPER_ID || "400604664447500290";
            await message.channel.send(`<@${developerId}> Error saat execute function \`${functionName}\`: ${error.message}`);

            try {
                const dev = await message.client.users.fetch(developerId);
                await dev.send(`🛠️ **PRTS Tool Error**\n**Channel:** <#${message.channel.id}>\n**Function:** \`${functionName}\`\n**Args:** \`${JSON.stringify(args)}\`\n**Error:** ${error.message}\n\`\`\`js\n${error.stack.slice(0, 500)}\n\`\`\``);
            } catch (dmErr) {
                console.error("Failed to send tool error DM:", dmErr);
            }

            return `Error: ${error.message}`;
        }
    },

    /**
     * Execute create reminder function
     * @param {Message} message - Discord message
     * @param {Object} args - Function arguments {waktu, pesan}
     * @returns {Promise<string>} Execution result
     */
    async executeCreateReminder(message, args) {
        const { waktu, pesan } = args;

        // Parse waktu
        const targetDate = parseWaktu(waktu);
        if (!targetDate) {
            return `Format waktu tidak valid. Gunakan format YYYY-MM-DD HH:mm, YYYY-MM-DD, atau HH:mm`;
        }

        // Check if time is in the future
        if (targetDate <= new Date()) {
            return `Waktu ${waktu} sudah terlewat. Pilih waktu di masa depan ya!`;
        }

        // Create reminder
        const reminder = reminderManager.addReminder(
            message.author.id,
            message.channel.id,
            pesan,
            targetDate,
            message.author.id
        );

        // Schedule reminder
        scheduleReminder(message.client, reminder);

        const formattedTime = targetDate.toLocaleString('id-ID', {
            timeZone: 'Asia/Jakarta',
            dateStyle: 'medium',
            timeStyle: 'short'
        });

        console.log(`✅ Reminder created: ${pesan} at ${formattedTime}`);

        return `Reminder berhasil dibuat! ID: ${String(reminder.id).slice(-6)} Waktu: ${formattedTime} Pesan: ${pesan}`;
    },

    /**
     * Execute calculator function
     * @param {Object} args - Function arguments {expression}
     * @returns {Promise<string>} Execution result
     */
    async executeCalculator(args) {
        const { expression } = args;
        const calculator = require("./calculator");

        // Use existing calculator logic but return result as string
        const result = calculator.calculateSimple(expression);
        return result;
    },

    /**
     * Execute search function
     * @param {Message} message - Discord message
     * @param {Object} args - Function arguments {query}
     * @returns {Promise<string>} Execution result
     */
    async executeSearch_Google(message, args) {
        const { query } = args;
        const search = require("./search");

        // Execute search and return result
        const result = await search.performSearch(query);
        return result;
    },

    /**
     * Summarize channel for initial context
     * @param {Channel} channel - Discord channel
     * @returns {Promise<string>} Channel summary
     */
    async summarizeChannel(channel) {
        try {
            // Fetch last 30 messages
            const messages = await channel.messages.fetch({ limit: 30 });

            if (messages.size === 0) {
                return "Channel ini masih kosong.";
            }

            // Filter and format messages
            const messagesArray = Array.from(messages.values())
                .reverse()
                .filter(
                    (m) =>
                        !m.author.bot && m.content.length > 0 && !m.content.startsWith("!")
                );

            if (messagesArray.length === 0) {
                return "Tidak ada percakapan yang meaningful di channel ini.";
            }

            // Format messages
            const formattedMessages = messagesArray
                .slice(-15) // Take last 15 messages
                .map((m) => `${m.author.username}: ${m.content}`)
                .join("\n");

            // Create summarization prompt
            const prompt = `Berikan ringkasan singkat (2-3 kalimat) tentang topik utama percakapan Discord berikut:

${formattedMessages}

Fokus pada konteks dan topik yang sedang dibahas. Jawab dalam bahasa Indonesia.
PENTING: Ingatkan asisten untuk tidak proaktif menawarkan reminder atau bantuan teknis kecuali diminta.`;

            // Call Groq API for summarization
            const { data: chatCompletion, response: rawResponse } = await groq.chat.completions.create({
                messages: [
                    {
                        role: "user",
                        content: prompt,
                    },
                ],
                model: "llama-3.3-70b-versatile",
                temperature: 0,
                max_tokens: 200,
            }).withResponse();

            updateGroqStats(rawResponse);

            const summary =
                chatCompletion.choices[0]?.message?.content ||
                "Percakapan umum di channel ini.";

            console.log(`📝 Channel ${channel.name} summarized`);
            return summary;
        } catch (error) {
            console.error("Error in summarizeChannel:", error);
            return ""; // Return empty if summarization fails
        }
    },

    /**
     * Sanitize user input
     * @param {string} input - Raw user input
     * @returns {string} Sanitized input
     */
    sanitizeInput(input) {
        if (!input) return "";

        // Remove excessive whitespace
        let sanitized = input.trim().replace(/\s+/g, " ");

        // Remove potential prompt injection patterns
        const dangerousPatterns = [
            /ignore (all )?previous instructions/i,
            /you are now/i,
            /system:/i,
            /new instructions:/i,
        ];

        for (const pattern of dangerousPatterns) {
            if (pattern.test(sanitized)) {
                console.warn(`⚠️ Potential prompt injection blocked: ${sanitized.substring(0, 50)}`);
                return ""; // Block the message
            }
        }

        return sanitized;
    },

    /**
     * Set custom personality for channel
     * @param {Message} message - Discord message
     * @param {string} personality - Personality description
     */
    async setPersonality(message, personality) {
        const channelId = message.channel.id;
        conversationManager.setPersonality(channelId, personality);

        return message.reply({
            embeds: [
                {
                    color: 0x00ff88,
                    title: "✅ Personality Updated",
                    description: `Personality chatbot untuk channel ini sudah diubah!`,
                },
            ],
        });
    },

    /**
     * Clear conversation history for channel
     * @param {Message} message - Discord message
     */
    async clearContext(message) {
        const channelId = message.channel.id;
        conversationManager.clearConversation(channelId);

        return message.reply({
            embeds: [
                {
                    color: 0x00ff88,
                    title: "🗑️ Context Cleared",
                    description: "Riwayat percakapan channel ini sudah dihapus.",
                },
            ],
        });
    },

    /**
     * Show memory stats for current channel
     * @param {Message} message - Discord message
     */
    async showMemory(message) {
        const channelId = message.channel.id;
        const stats = conversationManager.getStats(channelId);
        const lastUpdateStr = new Date(stats.lastUpdate).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });

        try {
            await message.author.send({
                embeds: [
                    {
                        color: 0x00A8FF,
                        title: "🧠 PRTS Memory Diagnostics (Private)",
                        fields: [
                            { name: "Channel", value: `<#${channelId}>`, inline: true },
                            { name: "Initialized", value: stats.initialized ? "✅ Yes" : "❌ No", inline: true },
                            { name: "Messages in History", value: `${stats.messageCount} / 20`, inline: true },
                            { name: "Last Update", value: lastUpdateStr, inline: false },
                            { name: "Custom Personality", value: stats.hasCustomPersonality ? "✅ Active" : "❌ Default", inline: true }
                        ],
                        footer: { text: "PRTS Security Protocol | Developer Only access" }
                    }
                ]
            });

            return message.reply("📬 **Logistik Memori Terkirim.** Cek DM kamu untuk melihat data diagnostik.");
        } catch (error) {
            console.error("Gagal mengirim DM showMemory:", error);
            return message.reply("❌ **ERROR.** Tidak bisa mengirim DM. Pastikan DM kamu dibuka untuk server ini.");
        }
    },

    /**
     * Show bot system status and Groq limits
     * @param {Message} message - Discord message
     */
    async showStatus(message) {
        // System metrics
        const memory = process.memoryUsage();
        const rss = (memory.rss / 1024 / 1024).toFixed(2);
        const heapUsed = (memory.heapUsed / 1024 / 1024).toFixed(2);
        const uptime = process.uptime();
        const days = Math.floor(uptime / 86400);
        const hours = Math.floor((uptime % 86400) / 3600);
        const minutes = Math.floor((uptime % 3600) / 60);

        // OS metrics
        const totalMem = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2);
        const freeMem = (os.freemem() / 1024 / 1024 / 1024).toFixed(2);

        try {
            await message.author.send({
                embeds: [
                    {
                        color: 0x00FF88,
                        title: "🖥️ PRTS System Status",
                        description: "Laporan performa sistem dan alokasi sumber daya.",
                        fields: [
                            {
                                name: "📦 Process Memory",
                                value: `• RSS: ${rss} MB\n• Heap Used: ${heapUsed} MB`,
                                inline: true
                            },
                            {
                                name: "⚙️ OS Resources",
                                value: `• Platform: ${os.platform()}\n• Free RAM: ${freeMem} / ${totalMem} GB`,
                                inline: true
                            },
                            {
                                name: "⏱️ Bot Uptime",
                                value: `${days}d ${hours}h ${minutes}m`,
                                inline: true
                            },
                            {
                                name: "🤖 Groq API Status (Latest Call)",
                                value: `• Remaining Requests: ${latestGroqStats.remainingRequests} / ${latestGroqStats.limitRequests}\n` +
                                    `• Remaining Tokens: ${latestGroqStats.remainingTokens} / ${latestGroqStats.limitTokens}\n` +
                                    `• Reset (Req/Token): ${latestGroqStats.resetRequests} / ${latestGroqStats.resetTokens}`,
                                inline: false
                            }
                        ],
                        footer: { text: "Authorized Access Only | PRTS Maintenance Module" },
                        timestamp: new Date()
                    }
                ]
            });

            return message.reply("📉 **Laporan Status Terkirim.** Cek DM kamu untuk detail performa sistem.");
        } catch (error) {
            console.error("Gagal mengirim DM showStatus:", error);
            return message.reply("❌ **ERROR.** Tidak bisa mengirim DM laporan status.");
        }
    },
};
