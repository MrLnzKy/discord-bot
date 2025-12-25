const { EmbedBuilder } = require("discord.js");

module.exports = {
  async show(message) {
    const embed = new EmbedBuilder()
      .setColor("#00A8FF")
      .setTitle("📚 Manual Sistem PRTS")
      .setDescription(
        "Kini kamu bisa berinteraksi dengan PRTS secara natural!\n" +
        "Cukup ketik `!prts <pesan>` untuk mengobrol atau meminta bantuan."
      )
      .addFields(
        {
          name: "🤖 AI CHATBOT",
          value:
            "PRTS dapat membantu membuatkan **Reminder**, melakukan **Search**, atau **Menghitung** secara otomatis melalui percakapan.\n" +
            "• *Contoh:* `!prts ingetin besok jam 8 pagi beli kopi`",
          inline: false,
        },
        {
          name: "🛠️ COMMANDS UTAMA",
          value:
            "• `!prts reminders` - List reminder aktif\n" +
            "• `!prts remind delete <id>` - Hapus reminder\n" +
            "• `!prts detect` - Analisis objek gambar (Upload foto)\n" +
            "• `!prts sum` - Ringkasan percakapan channel\n" +
            "• `!prts clear` - Reset ingatan chatbot",
          inline: false,
        },
        {
          name: "🎮 GAME BUILDS",
          value:
            "• `!prts ww <nama>` - Build Wuthering Waves\n" +
            "• `!prts pgr <element> <nama>` - Build PGR",
          inline: false,
        },
        {
          name: "ℹ️ INFORMASI",
          value: "• `!prts info` - Tentang bot | `!prts help` - Menu ini",
          inline: false,
        }
      )
      .setFooter({
        text: "System status: Operational | PRTS v1.5",
        iconURL: message.client.user.displayAvatarURL(),
      })
      .setTimestamp();

    return message.reply({ embeds: [embed] });
  },

  async showReminder(message) {
    // Memberikan info ringkas karena reminder sudah bisa lewat chatbot
    return this.show(message);
  },
};
