const { EmbedBuilder } = require("discord.js");

module.exports = {
  async show(message) {
    // Ambil data dari environment variables
    const developerName = process.env.DEVELOPER_NAME || "Developer";
    const githubUsername = process.env.GITHUB_USERNAME || "yourusername";
    const githubRepo = process.env.GITHUB_REPO || "discord-bot-prts";
    const developerEmail = process.env.DEVELOPER_EMAIL || "email@example.com";
    const botVersion = process.env.BOT_VERSION || "1.0.0";

    const githubUrl = `https://github.com/${githubUsername}/${githubRepo}`;
    const issuesUrl = `${githubUrl}/issues`;
    const discussionsUrl = `${githubUrl}/discussions`;

    const embed = new EmbedBuilder()
      .setColor("#00A8FF")
      .setTitle("🤖 PRTS Bot - Information")
      .setDescription(
        "Bot Discord multifungsi dengan **smart reminder system**, " +
          "pencarian Google, kalkulator, deteksi objek, dan game build images."
      )
      .setThumbnail(message.client.user.displayAvatarURL())
      .addFields(
        {
          name: "✨ Fitur Utama",
          value:
            "• ⏰ **Smart Reminder** - Auto-snooze setiap 2 menit\n" +
            "• 🧠 **Command Suggestion** - Fuzzy matching untuk typo\n" +
            "• 🔍 **Google Search** - Cari artikel dengan preview\n" +
            "• 🧮 **Kalkulator** - Operasi matematika dasar\n" +
            "• 🖼️ **Deteksi Objek** - ML object detection\n" +
            "• 🎮 **Game Builds** - WW & PGR character builds",
          inline: false,
        },
        {
          name: "📚 GitHub Repository",
          value:
            "🔗 [" +
            githubRepo +
            "](" +
            githubUrl +
            ")\n\n" +
            "⭐ Star repository jika bermanfaat!\n" +
            "🐛 [Report bugs](" +
            issuesUrl +
            ")\n" +
            "💡 [Feature request](" +
            discussionsUrl +
            ")",
          inline: false,
        },
        {
          name: "📖 Documentation",
          value:
            "• `!prts help` - Lihat semua command\n" +
            "• `!prts help reminder` - Help detail reminder\n" +
            "• [README.md](" +
            githubUrl +
            "#readme) - Full documentation",
          inline: false,
        },
        {
          name: "ℹ️ Bot Info",
          value:
            "• **Version:** " +
            botVersion +
            "\n" +
            "• **Library:** Discord.js v14\n" +
            "• **Node.js:** v20+\n" +
            "• **Servers:** " +
            message.client.guilds.cache.size +
            "\n" +
            "• **Uptime:** " +
            formatUptime(message.client.uptime),
          inline: false,
        },
        {
          name: "👨‍💻 Developer",
          value:
            "**" +
            developerName +
            "**\n" +
            "• GitHub: [@" +
            githubUsername +
            "](https://github.com/" +
            githubUsername +
            ")\n" +
            "• Email: " +
            developerEmail,
          inline: false,
        },
        {
          name: "📄 License",
          value: "MIT License - Free to use and modify",
          inline: false,
        }
      )
      .setFooter({
        text: "Made with ❤️ and ☕ | Type !prts help for commands",
        iconURL: message.client.user.displayAvatarURL(),
      })
      .setTimestamp();

    return message.reply({ embeds: [embed] });
  },
};

function formatUptime(ms) {
  const seconds = Math.floor((ms / 1000) % 60);
  const minutes = Math.floor((ms / (1000 * 60)) % 60);
  const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
  const days = Math.floor(ms / (1000 * 60 * 60 * 24));

  const parts = [];
  if (days > 0) parts.push(days + "d");
  if (hours > 0) parts.push(hours + "h");
  if (minutes > 0) parts.push(minutes + "m");
  if (seconds > 0) parts.push(seconds + "s");

  return parts.join(" ") || "0s";
}
