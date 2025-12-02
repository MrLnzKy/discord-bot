const fs = require("fs");
const path = require("path");
const { AttachmentBuilder } = require("discord.js");

module.exports = {
  async send(message, input) {
    const searchName = input.slice(3).toLowerCase();
    const folderPath = path.join(__dirname, "../../../model/ww_build");

    if (!fs.existsSync(folderPath)) {
      return message.reply("❌ Folder model/ww_build tidak ditemukan.");
    }

    const files = fs.readdirSync(folderPath);
    const match = files.find((f) => f.toLowerCase().includes(searchName));

    if (!match) {
      return message.reply("❌ Gambar tidak ditemukan 😢");
    }

    const filePath = path.join(folderPath, match);
    const attachment = new AttachmentBuilder(filePath);
    return message.reply({ files: [attachment] });
  },
};
