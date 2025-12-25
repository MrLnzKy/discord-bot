const { EmbedBuilder } = require("discord.js");

module.exports = {
  async calculate(message, mathMatch) {
    const num1 = Number(mathMatch[1]);
    const operator = mathMatch[2];
    const num2 = Number(mathMatch[3]);

    let result;
    switch (operator) {
      case "+":
        result = num1 + num2;
        break;
      case "-":
        result = num1 - num2;
        break;
      case "*":
        result = num1 * num2;
        break;
      case "/":
        if (num2 === 0) return message.reply("❌ Tidak bisa bagi 0 🚫");
        result = num1 / num2;
        break;
    }

    const embed = new EmbedBuilder()
      .setColor("#00FF88")
      .setTitle("🧮 Kalkulator")
      .addFields(
        { name: "Input", value: `${num1} ${operator} ${num2}` },
        { name: "Hasil", value: `**${result}**` }
      );

    return message.reply({ embeds: [embed] });
  },

  calculateSimple(expression) {
    try {
      // Basic validation for safety
      if (!/^[0-9+\-*/\s.()]+$/.test(expression)) {
        return "Ekspresi tidak valid or mengandung karakter terlarang.";
      }

      const result = eval(expression); // Safe enough since we regex validated
      return `Hasil dari ${expression} adalah ${result}`;
    } catch (error) {
      return `Gagal menghitung: ${error.message}`;
    }
  },
};
