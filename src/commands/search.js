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
const COOLDOWN_TIME = 30000; // 30 detik

module.exports = {
  async search(message, query) {
    try {
      // Check if API key exists
      if (!process.env.GROQ_API_KEY || !groq) {
        return message.reply({
          embeds: [
            {
              color: 0xff0000,
              title: "❌ API Key Tidak Ditemukan",
              description:
                "Fitur search memerlukan Groq API key.\n\n" +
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
                description: `Tunggu **${timeLeft} detik** sebelum search lagi.`,
              },
            ],
          });
        }
      }

      // Set cooldown
      userCooldowns.set(userId, now);
      setTimeout(() => userCooldowns.delete(userId), COOLDOWN_TIME);

      // Validate query
      if (!query || query.trim().length === 0) {
        return message.reply({
          embeds: [
            {
              color: 0xff0000,
              title: "❌ Query Kosong",
              description:
                "**Format:** `!prts search <pertanyaan>`\n\n" +
                "**Contoh:**\n" +
                "• `!prts search apa itu artificial intelligence`\n" +
                "• `!prts search cara install nodejs`\n" +
                "• `!prts search perbedaan react dan vue`",
            },
          ],
        });
      }

      // Send loading message
      const loadingMsg = await message.reply({
        embeds: [
          {
            color: 0xffa500,
            title: "🔍 Mencari Informasi...",
            description: `Memproses pertanyaan: **${query}**`,
          },
        ],
      });

      console.log(`\n🔍 AI Search: "${query}"`);

      // Create prompt for AI
      const currentDate = new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

      const prompt = `Kamu adalah asisten pencarian informasi yang membantu menjawab pertanyaan dengan akurat dan informatif.

Tanggal hari ini: ${currentDate}

Pertanyaan user: ${query}

Berikan jawaban yang:
1. Akurat dan faktual
2. Jelas dan mudah dipahami
3. Terstruktur dengan baik (gunakan paragraf pendek)
4. Maksimal 3-4 paragraf
5. Dalam bahasa Indonesia
6. Ringkas tapi informatif (target: 300-400 kata)

Jika pertanyaan meminta data terkini atau berita terbaru setelah knowledge cutoff-mu, jelaskan bahwa informasi mungkin tidak up-to-date dan sarankan untuk cek sumber terpercaya.`;

      // Call Groq API
      const chatCompletion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content:
              "Kamu adalah asisten yang membantu mencari dan menjelaskan informasi dengan akurat. Berikan jawaban yang informatif, terstruktur, dan mudah dipahami dalam bahasa Indonesia. Jawab dengan ringkas namun lengkap.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.7,
        max_tokens: 800, // Kurangi dari 1000
      });

      const answer =
        chatCompletion.choices[0]?.message?.content ||
        "Maaf, tidak dapat menemukan informasi.";

      console.log("✅ Answer generated\n");

      // DISCORD EMBED LIMITS:
      // - Description: 4096 chars
      // - Field value: 1024 chars
      // - Total embed: 6000 chars

      // Split answer into chunks jika terlalu panjang
      const MAX_DESC_LENGTH = 4000;

      if (answer.length <= MAX_DESC_LENGTH) {
        // Single embed - answer di description
        const resultEmbed = new EmbedBuilder()
          .setColor("#00A8FF")
          .setTitle("🔍 Hasil Pencarian")
          .setDescription(`**Pertanyaan:** ${query}\n\n${answer}`)
          .setFooter({
            text: "Powered by Groq AI (Llama 3.3 70B) • PRTS Bot",
            iconURL: message.client.user.displayAvatarURL(),
          })
          .setTimestamp();

        await loadingMsg.edit({ embeds: [resultEmbed] });
      } else {
        // Split into multiple embeds
        const chunks = splitText(answer, MAX_DESC_LENGTH);

        const embeds = chunks.map((chunk, index) => {
          const embed = new EmbedBuilder()
            .setColor("#00A8FF")
            .setDescription(chunk);

          if (index === 0) {
            embed.setTitle("🔍 Hasil Pencarian");
            embed.setDescription(`**Pertanyaan:** ${query}\n\n${chunk}`);
          }

          if (index === chunks.length - 1) {
            embed.setFooter({
              text: "Powered by Groq AI (Llama 3.3 70B) • PRTS Bot",
              iconURL: message.client.user.displayAvatarURL(),
            });
            embed.setTimestamp();
          }

          return embed;
        });

        await loadingMsg.edit({ embeds: embeds });
      }
    } catch (error) {
      console.error("Error in search command:", error);

      let errorMsg = "❌ Terjadi Error";
      let troubleshoot = "";

      if (error.message && error.message.includes("API key")) {
        errorMsg = "❌ API Key Tidak Valid";
        troubleshoot = "Generate key baru di https://console.groq.com";
      } else if (
        error.message &&
        (error.message.includes("429") || error.message.includes("rate limit"))
      ) {
        errorMsg = "⏱️ Rate Limit Exceeded";
        troubleshoot =
          "Free tier: 30 requests/minute. Tunggu sebentar lalu coba lagi.";
      } else if (error.message && error.message.includes("quota")) {
        errorMsg = "📊 Quota Habis";
        troubleshoot = "Cek quota di Groq Console.";
      }

      return message.reply({
        embeds: [
          {
            color: 0xff0000,
            title: errorMsg,
            description:
              troubleshoot || "Terjadi error saat mencari informasi.",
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

  async performSearch(query) {
    try {
      if (!process.env.GROQ_API_KEY || !groq) return "API Key tidak tersedia.";

      const prompt = `Berikan jawaban singkat dan padat untuk pertanyaan berikut: ${query}\n\nJawab dalam bahasa Indonesia, maksimal 2 paragraf.`;

      const chatCompletion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: "Kamu adalah asisten pencarian informasi yang ringkas.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.5,
        max_tokens: 400,
      });

      return chatCompletion.choices[0]?.message?.content || "Tidak ada hasil.";
    } catch (error) {
      console.error("Error in performSearch:", error);
      return `Error: ${error.message}`;
    }
  },
};

// Helper function to split text into chunks
function splitText(text, maxLength) {
  const chunks = [];
  let currentChunk = "";

  // Split by paragraphs first
  const paragraphs = text.split("\n\n");

  for (const paragraph of paragraphs) {
    if ((currentChunk + paragraph).length <= maxLength) {
      currentChunk += (currentChunk ? "\n\n" : "") + paragraph;
    } else {
      if (currentChunk) {
        chunks.push(currentChunk);
      }

      // If single paragraph is too long, split by sentences
      if (paragraph.length > maxLength) {
        const sentences = paragraph.match(/[^.!?]+[.!?]+/g) || [paragraph];
        let sentenceChunk = "";

        for (const sentence of sentences) {
          if ((sentenceChunk + sentence).length <= maxLength) {
            sentenceChunk += sentence;
          } else {
            if (sentenceChunk) {
              chunks.push(sentenceChunk);
            }
            sentenceChunk = sentence;
          }
        }

        currentChunk = sentenceChunk;
      } else {
        currentChunk = paragraph;
      }
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk);
  }

  return chunks;
}
