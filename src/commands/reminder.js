const reminderManager = require("../features/reminder/reminderManager");
const { scheduleReminder } = require("../features/reminder/reminderScheduler");
const { parseWaktu } = require("../features/reminder/reminderParser");
const {
  createReminderEmbed,
  createErrorEmbed,
} = require("../utils/embedBuilder");

module.exports = {
  async create(message, input) {
    const parts = input
      .slice(7)
      .split("|")
      .map((s) => s.trim());

    if (parts.length < 2) {
      return message.reply({
        embeds: [
          createErrorEmbed(
            "Format Salah",
            "**Format yang benar:**\n" +
              "`!prts remind <waktu> | <pesan>`\n" +
              "`!prts remind <waktu> | <pesan> | @user` (opsional)\n\n" +
              "**Contoh:**\n" +
              "• `!prts remind 2025-12-03 14:30 | Meeting dengan tim`\n" +
              "• `!prts remind 2025-12-05 | Deadline laporan | @john`\n" +
              "• `!prts remind 15:00 | Minum obat`"
          ),
        ],
      });
    }

    const waktuInput = parts[0];
    const pesanReminder = parts[1];

    // Deteksi mention user (opsional)
    let targetUserId = message.author.id;
    let targetUserMention = `<@${message.author.id}>`;

    if (parts.length === 3) {
      const mentionMatch = parts[2].match(/<@!?(\d+)>/);
      if (mentionMatch) {
        targetUserId = mentionMatch[1];
        targetUserMention = `<@${targetUserId}>`;
      } else {
        return message.reply({
          embeds: [
            createErrorEmbed(
              "Format User Salah",
              "Format mention user: `@username` atau `<@userID>`\n\n" +
                "**Contoh:**\n" +
                "`!prts remind 15:00 | Meeting | @john`"
            ),
          ],
        });
      }
    }

    const targetDate = parseWaktu(waktuInput);

    if (!targetDate) {
      return message.reply({
        embeds: [
          createErrorEmbed(
            "Format Waktu Salah",
            "**Format yang didukung:**\n" +
              "• `YYYY-MM-DD HH:mm` - Tanggal dan jam lengkap\n" +
              "• `YYYY-MM-DD` - Tanggal saja (reminder jam 00:00)\n" +
              "• `HH:mm` - Jam saja (hari ini)"
          ),
        ],
      });
    }

    if (targetDate <= new Date()) {
      return message.reply({
        embeds: [
          createErrorEmbed(
            "Waktu Sudah Terlewat",
            "Waktu yang Anda masukkan sudah lewat. Silakan pilih waktu di masa depan."
          ),
        ],
      });
    }

    const reminder = reminderManager.addReminder(
      targetUserId,
      message.channel.id,
      pesanReminder,
      targetDate,
      message.author.id
    );

    scheduleReminder(message.client, reminder);

    return message.reply({
      embeds: [
        createReminderEmbed(
          targetDate,
          pesanReminder,
          reminder.id,
          targetUserMention
        ),
      ],
    });
  },

  async list(message) {
    const userReminders = reminderManager.getUserReminders(message.author.id);

    if (userReminders.length === 0) {
      return message.reply({
        embeds: [
          {
            color: 0xffa500,
            title: "📋 Daftar Reminder",
            description: "Kamu belum memiliki reminder aktif.",
          },
        ],
      });
    }

    const embed = {
      color: 0x00a8ff,
      title: "📋 Daftar Reminder Aktif",
      description:
        `Total: **${userReminders.length}** reminder\n\n` +
        `Untuk menghapus: \`!prts remind delete <id>\``,
      fields: userReminders.map((r, index) => {
        const shortId = String(r.id).slice(-6);
        return {
          name: `${index + 1}. ${r.message} [ID: ${shortId}]`,
          value: `⏰ ${new Date(r.targetDate).toLocaleString("id-ID", {
            timeZone: "Asia/Jakarta",
          })}\n👤 Untuk: <@${r.userId}>`,
        };
      }),
    };

    return message.reply({ embeds: [embed] });
  },

  async delete(message, input) {
    // Format: !prts remind delete <id>
    const idInput = input.slice(14).trim();

    if (!idInput) {
      return message.reply({
        embeds: [
          createErrorEmbed(
            "ID Tidak Valid",
            "**Format:** `!prts remind delete <id>`\n\n" +
              "Lihat ID reminder dengan: `!prts reminders`"
          ),
        ],
      });
    }

    const userReminders = reminderManager.getUserReminders(message.author.id);

    // Cari reminder berdasarkan short ID atau full ID
    const reminder = userReminders.find((r) => {
      const shortId = String(r.id).slice(-6);
      return String(r.id) === idInput || shortId === idInput;
    });

    if (!reminder) {
      return message.reply({
        embeds: [
          createErrorEmbed(
            "Reminder Tidak Ditemukan",
            "ID reminder tidak valid atau bukan milik Anda.\n\n" +
              "Lihat daftar reminder: `!prts reminders`"
          ),
        ],
      });
    }

    // Hapus reminder
    const success = reminderManager.removeReminder(reminder.id);

    if (success) {
      const {
        cancelScheduledReminder,
      } = require("../features/reminder/reminderScheduler");
      cancelScheduledReminder(reminder.id);

      return message.reply({
        embeds: [
          {
            color: 0x00ff88,
            title: "✅ Reminder Berhasil Dihapus",
            description: `**Pesan:** ${reminder.message}\n**Waktu:** ${new Date(
              reminder.targetDate
            ).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}`,
          },
        ],
      });
    } else {
      return message.reply({
        embeds: [
          createErrorEmbed(
            "Gagal Menghapus",
            "Terjadi error saat menghapus reminder."
          ),
        ],
      });
    }
  },
};
