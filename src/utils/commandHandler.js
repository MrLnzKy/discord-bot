const reminderCommand = require("../commands/reminder");
const detectionCommand = require("../commands/detection");
const calculatorCommand = require("../commands/calculator");
const searchCommand = require("../commands/search");
const helpCommand = require("../commands/help");
const infoCommand = require("../commands/info");
const summaryCommand = require("../commands/summary");
const chatbotCommand = require("../commands/chatbot");
const wwCommand = require("../features/image/wwHandler");
const pgrCommand = require("../features/image/pgrHandler");
const { EmbedBuilder } = require("discord.js");
const { generateSuggestionEmbed } = require("./commandSuggestion");

module.exports = async function commandHandler(client, message) {
  const input = message.content.replace("!prts", "").trim();
  const attachment = message.attachments.first();

  try {
    // Help commands
    if (input.toLowerCase() === "help") {
      return await helpCommand.show(message);
    }
    if (input.toLowerCase() === "help reminder") {
      return await helpCommand.showReminder(message);
    }

    // Info command
    if (input.toLowerCase() === "info") {
      return await infoCommand.show(message);
    }

    // Reminder commands
    if (input.toLowerCase().startsWith("remind delete ")) {
      return await reminderCommand.delete(message, input);
    }
    if (input.toLowerCase().startsWith("remind ")) {
      return await reminderCommand.create(message, input);
    }
    if (input.toLowerCase() === "reminders") {
      return await reminderCommand.list(message);
    }

    // Image detection
    if (input.toLowerCase() === "detect" && attachment) {
      return await detectionCommand.detect(message, attachment);
    }

    // Game build images
    if (input.toLowerCase().startsWith("ww ")) {
      return await wwCommand.send(message, input);
    }
    if (input.toLowerCase().startsWith("pgr ")) {
      return await pgrCommand.send(message, input);
    }

    // Calculator
    const mathMatch = input.match(/(\d+)\s*([+\-*/])\s*(\d+)/);
    if (mathMatch) {
      return await calculatorCommand.calculate(message, mathMatch);
    }

    // Summary command
    if (input.toLowerCase().startsWith("sum")) {
      return await summaryCommand.summarize(message, input);
    }

    // Clear context/memory command
    if (input.toLowerCase() === "clear") {
      return await chatbotCommand.clearContext(message);
    }

    // Show Memory Diagnostic (Restricted to @lanzsky)
    if (input.toLowerCase() === "showmemory") {
      const developerId = process.env.DEVELOPER_ID || "400604664447500290";
      if (message.author.id !== developerId) {
        return message.reply("❌ **ERROR: ACCESS DENIED.**\nAnda tidak memiliki otorisasi untuk mengakses modul logistik memori PRTS.");
      }
      return await chatbotCommand.showMemory(message);
    }

    // Show Bot Status (Restricted to @lanzsky)
    if (input.toLowerCase() === "showstatus") {
      const developerId = process.env.DEVELOPER_ID || "400604664447500290";
      if (message.author.id !== developerId) {
        return message.reply("❌ **ERROR: ACCESS DENIED.**\nAnda tidak memiliki otorisasi untuk mengakses modul status sistem PRTS.");
      }
      return await chatbotCommand.showStatus(message);
    }

    // Google search (explicit command)
    if (input.toLowerCase().startsWith("search ")) {
      const query = input.slice(7).trim();
      if (!query) {
        return message.reply({
          embeds: [
            {
              color: 0xff0000,
              title: "❌ Query Kosong",
              description:
                "**Format:** `!prts search <query>`\n\n**Contoh:**\n• `!prts search artificial intelligence`\n• `!prts search nodejs tutorial`",
            },
          ],
        });
      }
      return await searchCommand.search(message, query);
    }

    // Greeting (empty input)
    if (input === "") {
      const embed = new EmbedBuilder()
        .setColor("#00A8FF")
        .setTitle("Halo, Doctor 👋")
        .setDescription(
          "PRTS siap membantu. Kamu bisa langsung mengobrol denganku atau meminta bantuan seperti reminder secara natural.\n\n" +
          "• Ketik `!prts help` untuk daftar command\n" +
          "• Ketik `!prts info` untuk informasi bot"
        );
      return message.reply({ embeds: [embed] });
    }

    // Fallback to AI Chatbot for natural language
    return await chatbotCommand.chat(message, input);
  } catch (error) {
    console.error("Command error:", error);
    const developerId = process.env.DEVELOPER_ID || "400604664447500290";

    // Send DM to developer
    try {
      const dev = await message.client.users.fetch(developerId);
      await dev.send(`❌ **PRTS Command Error**\n**User:** ${message.author.tag}\n**Command:** ${message.content}\n**Error:** ${error.message}\n\`\`\`js\n${error.stack.slice(0, 1000)}\n\`\`\``);
    } catch (dmErr) {
      console.error("Failed to send error DM to developer:", dmErr);
    }

    return message.reply(`❌ Terjadi error saat memproses command. <@${developerId}> tolong cek segera.`);
  }
};
