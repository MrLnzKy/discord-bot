const fs = require("fs");
const path = require("path");
const { AttachmentBuilder } = require("discord.js");

module.exports = {
  async send(message, input) {
    const parts = input.split(" ");
    if (parts.length < 3) {
      return message.reply("❌ Format: !prts pgr <element> <name>");
    }

    const element = parts[1].toLowerCase();
    const name = parts.slice(2).join(" ").toLowerCase();

    const folderPath = path.join(
      __dirname,
      "../../../model/pgr_build",
      element
    );

    if (!fs.existsSync(folderPath)) {
      return message.reply(`❌ Folder ${element} tidak ditemukan.`);
    }

    const files = fs.readdirSync(folderPath);
    const match = files.find((f) => f.toLowerCase().includes(name));

    if (!match) {
      return message.reply(
        `❌ Gambar "${name}" dengan element "${element}" tidak ditemukan 😢`
      );
    }

    const filePath = path.join(folderPath, match);
    const attachment = new AttachmentBuilder(filePath);
    return message.reply({ files: [attachment] });
  },
};
