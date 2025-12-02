const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");
const { EmbedBuilder, AttachmentBuilder } = require("discord.js");

module.exports = {
  async detect(message, attachment) {
    if (!attachment.contentType?.startsWith("image")) {
      return message.reply("❌ File harus berupa gambar!");
    }

    try {
      const response = await axios.get(attachment.url, {
        responseType: "arraybuffer",
      });
      const formData = new FormData();
      formData.append("image", Buffer.from(response.data), "image.png");

      const result = await axios.post(
        "http://localhost:5000/detect",
        formData,
        {
          headers: formData.getHeaders(),
          responseType: "arraybuffer",
        }
      );

      // Pastikan folder temp ada
      const tempDir = path.join(__dirname, "../../public/temp");
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }

      const resultPath = path.join(tempDir, "result.png");
      fs.writeFileSync(resultPath, result.data);
      const attachmentResult = new AttachmentBuilder(resultPath);

      const detectionCount = result.headers["x-detections-count"] || 0;

      const embed = new EmbedBuilder()
        .setTitle("Hasil Deteksi Objek")
        .setDescription(`Jumlah objek terdeteksi: **${detectionCount}**`)
        .setColor("#FF0000")
        .setImage("attachment://result.png");

      return message.reply({ embeds: [embed], files: [attachmentResult] });
    } catch (err) {
      console.error(err);
      return message.reply("❌ Terjadi error saat mendeteksi objek di gambar.");
    }
  },
};
