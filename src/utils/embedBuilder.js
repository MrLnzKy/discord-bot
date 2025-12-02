const { EmbedBuilder } = require("discord.js");

function createReminderEmbed(targetDate, message, id, userMention) {
  return new EmbedBuilder()
    .setColor("#00FF88")
    .setTitle("✅ Reminder Berhasil Dibuat")
    .addFields(
      {
        name: "📅 Waktu",
        value: targetDate.toLocaleString("id-ID", {
          timeZone: "Asia/Jakarta",
        }),
      },
      { name: "📝 Pesan", value: message },
      { name: "👤 Untuk", value: userMention || "Diri sendiri" }
    )
    .setFooter({ text: `ID: ${id}` });
}

function createErrorEmbed(title, description) {
  return new EmbedBuilder()
    .setColor("#FF0000")
    .setTitle(`❌ ${title}`)
    .setDescription(description);
}

module.exports = {
  createReminderEmbed,
  createErrorEmbed,
};
