const reminderCommand = require("../commands/reminder");
const detectionCommand = require("../commands/detection");
const calculatorCommand = require("../commands/calculator");
const searchCommand = require("../commands/search");
const helpCommand = require("../commands/help");
const infoCommand = require("../commands/info"); // TAMBAHKAN INI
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
        .setTitle("Halo 👋")
        .setDescription(
          "Aku aktif dan siap membantu!\n\n" +
            "• Ketik `!prts help` untuk melihat semua command\n" +
            "• Ketik `!prts info` untuk informasi bot dan GitHub"
        );
      return message.reply({ embeds: [embed] });
    }

    // Unknown command - Generate smart suggestion
    const suggestionEmbed = generateSuggestionEmbed(input);
    return message.reply({ embeds: [suggestionEmbed] });
  } catch (error) {
    console.error("Command error:", error);
    return message.reply("❌ Terjadi error saat memproses command.");
  }
};
