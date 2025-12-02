const { EmbedBuilder } = require("discord.js");

module.exports = {
  async show(message) {
    const embed = new EmbedBuilder()
      .setColor("#00A8FF")
      .setTitle("📚 Daftar Command Bot PRTS")
      .setDescription(
        "Berikut adalah daftar command yang tersedia.\n" +
          "Gunakan `!prts help reminder` untuk detail reminder.\n" +
          "Gunakan `!prts info` untuk informasi bot dan GitHub."
      )
      .addFields(
        {
          name: "⏰ REMINDER",
          value:
            "• `!prts remind <waktu> | <pesan>` - Buat reminder\n" +
            "• `!prts remind <waktu> | <pesan> | @user` - Reminder untuk user lain\n" +
            "• `!prts reminders` - Lihat daftar reminder aktif\n" +
            "• `!prts remind delete <id>` - Hapus reminder\n\n" +
            "**Format Waktu:**\n" +
            "`YYYY-MM-DD HH:mm` - Tanggal & jam\n" +
            "`YYYY-MM-DD` - Tanggal saja (jam 00:00)\n" +
            "`HH:mm` - Jam saja (hari ini)\n\n" +
            "⚠️ **Auto-Snooze:** Jika tidak ada reaksi ✅ dalam 2 menit, bot akan mengingatkan lagi!",
          inline: false,
        },
        {
          name: "🔍 GOOGLE SEARCH",
          value:
            "• `!prts search <query>` - Cari artikel di Google\n" +
            "**Contoh:**\n" +
            "• `!prts search artificial intelligence`\n" +
            "• `!prts search nodejs tutorial`\n" +
            "• `!prts search discord bot development`",
          inline: false,
        },
        {
          name: "🧮 KALKULATOR",
          value:
            "• `!prts <angka> <operator> <angka>` - Hitung matematika\n" +
            "**Contoh:** `!prts 10 + 5`, `!prts 100 / 2`\n" +
            "**Operator:** `+`, `-`, `*`, `/`",
          inline: false,
        },
        {
          name: "🖼️ DETEKSI GAMBAR",
          value:
            "• `!prts detect` - Deteksi objek di gambar\n" +
            "(Upload gambar bersamaan dengan command)",
          inline: false,
        },
        {
          name: "🎮 GAME BUILD IMAGES",
          value:
            "• `!prts ww <nama>` - Kirim gambar build Wuthering Waves\n" +
            "• `!prts pgr <element> <nama>` - Kirim gambar build Punishing Gray Raven\n" +
            "**Contoh:** `!prts ww jiyan`, `!prts pgr dark bianca`",
          inline: false,
        },
        {
          name: "ℹ️ LAINNYA",
          value:
            "• `!prts` - Sapa bot\n" +
            "• `!prts help` - Tampilkan menu ini\n" +
            "• `!prts help reminder` - Help detail reminder",
          inline: false,
        }
      )
      .setFooter({
        text: "Bot PRTS v1.0 | Developed with ❤️",
        iconURL: message.client.user.displayAvatarURL(),
      })
      .setTimestamp();

    return message.reply({ embeds: [embed] });
  },

  async showReminder(message) {
    const embed = new EmbedBuilder()
      .setColor("#FF6B6B")
      .setTitle("⏰ Help - Reminder Commands")
      .setDescription("Panduan lengkap fitur Reminder")
      .addFields(
        {
          name: "📝 Membuat Reminder",
          value:
            "**Format:**\n" +
            "`!prts remind <waktu> | <pesan>`\n" +
            "`!prts remind <waktu> | <pesan> | @user`\n\n" +
            "**Contoh:**\n" +
            "• `!prts remind 2025-12-03 14:30 | Meeting dengan tim`\n" +
            "• `!prts remind 2025-12-05 | Deadline laporan`\n" +
            "• `!prts remind 15:00 | Minum obat`\n" +
            "• `!prts remind 2025-12-03 10:00 | Stand-up meeting | @john`",
          inline: false,
        },
        {
          name: "📋 Melihat & Menghapus Reminder",
          value:
            "• `!prts reminders` - Lihat semua reminder aktif\n" +
            "• `!prts remind delete <id>` - Hapus reminder berdasarkan ID\n\n" +
            "**Contoh:**\n" +
            "`!prts remind delete 123456`",
          inline: false,
        },
        {
          name: "⚠️ Fitur Auto-Snooze",
          value:
            "Ketika reminder muncul:\n" +
            "1. Bot akan mengirim notifikasi dengan reaction ✅\n" +
            "2. Klik ✅ untuk konfirmasi\n" +
            "3. Jika **tidak ada reaksi dalam 2 menit**, bot akan mengingatkan kembali secara otomatis\n" +
            "4. Reminder baru akan muncul hingga Anda memberikan reaksi ✅",
          inline: false,
        },
        {
          name: "📅 Format Waktu",
          value:
            "**1. Tanggal + Jam:** `YYYY-MM-DD HH:mm`\n" +
            "**2. Tanggal saja:** `YYYY-MM-DD`\n" +
            "**3. Jam saja:** `HH:mm`",
          inline: false,
        }
      )
      .setFooter({ text: "Tip: React dengan ✅ untuk konfirmasi reminder!" })
      .setTimestamp();

    return message.reply({ embeds: [embed] });
  },
};
