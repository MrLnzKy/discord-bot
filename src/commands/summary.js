const { EmbedBuilder } = require("discord.js");
const Groq = require("groq-sdk");

// Initialize Groq
let groq = null;

if (process.env.GROQ_API_KEY) {
  groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });
}

// Cooldown system
const userCooldowns = new Map();
const COOLDOWN_TIME = 5000; // 60 detik

module.exports = {
  async summarize(message, input) {
    try {
      // Check if API key exists
      if (!process.env.GROQ_API_KEY || !groq) {
        return message.reply({
          embeds: [
            {
              color: 0xff0000,
              title: "❌ API Key Tidak Ditemukan",
              description:
                "Fitur summary memerlukan Groq API key.\n\n" +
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
                description: `Tunggu **${timeLeft} detik** sebelum menggunakan command ini lagi.\n\nCooldown ini untuk menghemat quota API.`,
              },
            ],
          });
        }
      }

      // Set cooldown
      userCooldowns.set(userId, now);
      setTimeout(() => userCooldowns.delete(userId), COOLDOWN_TIME);

      // Parse input
      const args = input
        .replace(/^sum\s*/i, "")
        .trim()
        .split(" ");

      let targetChannel = message.channel;
      let messageCount = 30;

      // Parse channel argument
      if (args.length > 0 && args[0]) {
        const channelMention = args[0].match(/^<#(\d+)>$/);
        if (channelMention) {
          const channelId = channelMention[1];
          targetChannel = await message.client.channels
            .fetch(channelId)
            .catch(() => null);
        } else if (/^\d+$/.test(args[0])) {
          targetChannel = await message.client.channels
            .fetch(args[0])
            .catch(() => null);
        }

        if (!targetChannel) {
          return message.reply({
            embeds: [
              {
                color: 0xff0000,
                title: "❌ Channel Tidak Ditemukan",
                description:
                  "Channel yang Anda maksud tidak ditemukan atau bot tidak memiliki akses.",
                fields: [
                  {
                    name: "Format",
                    value:
                      "`!prts sum` - Summary channel ini (30 pesan)\n" +
                      "`!prts sum #channel` - Summary channel tertentu\n" +
                      "`!prts sum #channel 50` - Summary 50 pesan terakhir",
                  },
                ],
              },
            ],
          });
        }
      }

      // Parse message count
      if (args.length > 1 && args[1] && /^\d+$/.test(args[1])) {
        messageCount = Math.min(parseInt(args[1]), 50);
      }

      // Check permissions
      if (
        !targetChannel
          .permissionsFor(message.client.user)
          .has(["ViewChannel", "ReadMessageHistory"])
      ) {
        return message.reply({
          embeds: [
            {
              color: 0xff0000,
              title: "❌ Tidak Ada Permission",
              description: `Bot tidak memiliki akses untuk membaca pesan di ${targetChannel}.`,
            },
          ],
        });
      }

      // Send loading message
      const loadingMsg = await message.reply({
        embeds: [
          {
            color: 0xffa500,
            title: "⏳ Menganalisis Percakapan...",
            description: `📝 Memproses ${messageCount} pesan terakhir dengan Groq AI...`,
          },
        ],
      });

      // Fetch messages
      const messages = await targetChannel.messages.fetch({
        limit: messageCount,
      });

      if (messages.size === 0) {
        return loadingMsg.edit({
          embeds: [
            {
              color: 0xffa500,
              title: "⚠️ Tidak Ada Pesan",
              description: `Tidak ada pesan yang ditemukan di ${targetChannel}.`,
            },
          ],
        });
      }

      // Filter and format messages
      const messagesArray = Array.from(messages.values())
        .reverse()
        .filter(
          (m) =>
            !m.author.bot && m.content.length > 0 && !m.content.startsWith("!")
        );

      if (messagesArray.length === 0) {
        return loadingMsg.edit({
          embeds: [
            {
              color: 0xffa500,
              title: "⚠️ Tidak Ada Pesan Valid",
              description: `Tidak ada pesan yang dapat dirangkum (hanya bot atau command).`,
            },
          ],
        });
      }

      // Limit messages to 25
      const limitedMessages = messagesArray.slice(-25);

      // Format messages for AI
      const formattedMessages = limitedMessages
        .map((m) => {
          return `${m.author.username}: ${m.content}`;
        })
        .join("\n");

      // Create prompt
      const prompt = `Rangkum percakapan Discord berikut dalam 3-4 kalimat singkat. Fokus pada topik utama dan kesimpulan penting saja.

Percakapan:
${formattedMessages}

Berikan rangkuman dalam bahasa Indonesia yang jelas dan padat.`;

      console.log("\n📤 Sending to Groq AI...");

      // Call Groq API
      const chatCompletion = await groq.chat.completions.create({
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        model: "llama-3.3-70b-versatile", // Model terbaik untuk summarization
        temperature: 0.5,
        max_tokens: 500,
      });

      const summary =
        chatCompletion.choices[0]?.message?.content ||
        "Tidak dapat menghasilkan summary.";

      console.log("✅ Summary generated by Groq\n");

      // Get basic stats
      const stats = {
        totalMessages: messagesArray.length,
        analyzedMessages: limitedMessages.length,
        participants: new Set(messagesArray.map((m) => m.author.id)).size,
      };

      // Create summary embed
      const summaryEmbed = new EmbedBuilder()
        .setColor("#00A8FF")
        .setTitle("📊 Kesimpulan Percakapan")
        .setDescription(summary)
        .addFields({
          name: "📈 Info",
          value:
            `Channel: ${targetChannel}\n` +
            `Pesan: ${stats.analyzedMessages} dari ${stats.totalMessages}\n` +
            `Partisipan: ${stats.participants} orang`,
          inline: false,
        })
        .setFooter({
          text: "Powered by Groq AI (Llama 3.3 70B) • PRTS Bot",
          iconURL: message.client.user.displayAvatarURL(),
        })
        .setTimestamp();

      await loadingMsg.edit({ embeds: [summaryEmbed] });
    } catch (error) {
      console.error("Error in summary command:", error);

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
          "Tunggu 1 menit lalu coba lagi.";
      } else if (error.message && error.message.includes("quota")) {
        errorMsg = "📊 Quota Habis";
        troubleshoot = "Cek quota di Groq Console.";
      } else if (error.message && error.message.includes("model")) {
        errorMsg = "🤖 Model Error";
        troubleshoot =
          "**Model tersedia:**\n" +
          "• llama-3.3-70b-versatile (recommended)\n" +
          "• mixtral-8x7b-32768\n" +
          "• llama3-70b-8192";
      }

      return message.reply({
        embeds: [
          {
            color: 0xff0000,
            title: errorMsg,
            description: troubleshoot || "Error tidak diketahui.",
            fields: error.message
              ? [
                  {
                    name: "Detail",
                    value: "``````",
                  },
                ]
              : [],
          },
        ],
      });
    }
  },
};
