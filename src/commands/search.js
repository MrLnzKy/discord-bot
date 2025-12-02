const axios = require("axios");
const cheerio = require("cheerio");
const { EmbedBuilder } = require("discord.js");

module.exports = {
  async search(message, query) {
    try {
      // Validasi query
      if (!query || query.trim().length === 0) {
        return message.reply({
          embeds: [
            {
              color: 0xff0000,
              title: "❌ Query Kosong",
              description:
                "Silakan masukkan kata kunci pencarian.\n\n**Format:** `!prts search <query>`",
            },
          ],
        });
      }

      // Tampilkan loading
      const loadingMsg = await message.reply("🔍 Mencari...");

      const apiKey = process.env.GOOGLE_API_KEY;
      const cx = process.env.GOOGLE_CX;
      const encodedQuery = encodeURIComponent(query);

      const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cx}&q=${encodedQuery}`;
      const res = await axios.get(url);

      const items = res.data.items;
      if (!items || items.length === 0) {
        await loadingMsg.delete();
        return message.reply({
          embeds: [
            {
              color: 0xffa500,
              title: "🔍 Tidak Ada Hasil",
              description: `Tidak ditemukan hasil untuk: **${query}**\n\nCoba gunakan kata kunci yang berbeda.`,
            },
          ],
        });
      }

      const first = items[0];
      const articleURL = first.link;

      const page = await axios.get(articleURL, {
        timeout: 10000,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      });
      const $ = cheerio.load(page.data);

      const paragraphs = $("p")
        .map((i, el) => $(el).text())
        .get()
        .join("\n\n")
        .trim();

      const cleanText = paragraphs.slice(0, 4000);
      const description =
        cleanText.length > 0
          ? cleanText.substring(0, 1000) +
            (cleanText.length > 1000 ? "..." : "")
          : first.snippet || "Tidak ada preview tersedia.";

      const embed = new EmbedBuilder()
        .setColor("#FFD700")
        .setTitle(`📰 ${first.title}`)
        .setURL(articleURL)
        .setDescription(description)
        .addFields({
          name: "🔗 Link",
          value: articleURL,
          inline: false,
        })
        .setFooter({ text: `Query: ${query}` })
        .setTimestamp();

      await loadingMsg.delete();
      return message.reply({ embeds: [embed] });
    } catch (err) {
      console.error("Search error:", err);

      // Specific error handling
      if (err.response?.status === 429) {
        return message.reply("❌ Terlalu banyak request. Coba lagi nanti.");
      } else if (err.code === "ECONNABORTED") {
        return message.reply(
          "❌ Timeout saat mengambil artikel. URL mungkin terlalu lambat."
        );
      } else {
        return message.reply("❌ Terjadi error saat mencari artikel.");
      }
    }
  },
};
