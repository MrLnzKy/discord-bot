const stringSimilarity = require("string-similarity");

// Daftar semua command yang valid
const availableCommands = [
  "help",
  "help reminder",
  "info",
  "sum",
  "remind",
  "reminders",
  "remind delete",
  "search",
  "detect",
  "ww",
  "pgr",
];

// Deskripsi command untuk suggestion
const commandDescriptions = {
  help: "Tampilkan daftar command",
  "help reminder": "Help detail reminder",
  info: "Informasi bot dan GitHub", // TAMBAHKAN INI
  sum: "Summary pesan di channel",
  remind: "Buat reminder baru",
  reminders: "Lihat daftar reminder",
  "remind delete": "Hapus reminder",
  search: "Cari artikel di Google",
  detect: "Deteksi objek di gambar",
  ww: "Kirim gambar build Wuthering Waves",
  pgr: "Kirim gambar build Punishing Gray Raven",
};

function findSimilarCommand(input, threshold = 0.4) {
  if (!input || input.trim().length === 0) {
    return null;
  }

  const inputLower = input.toLowerCase().trim();

  // Cek apakah input adalah kalkulator (angka operator angka)
  const mathMatch = inputLower.match(/^\d+\s*[+\-*/]\s*\d+$/);
  if (mathMatch) {
    return null;
  }

  // Cari command yang paling mirip
  const matches = stringSimilarity.findBestMatch(inputLower, availableCommands);
  const bestMatch = matches.bestMatch;

  if (bestMatch.rating >= threshold) {
    return {
      original: input,
      suggestion: bestMatch.target,
      score: bestMatch.rating,
      description: commandDescriptions[bestMatch.target] || "No description",
    };
  }

  // Cek jika user lupa spasi
  for (const cmd of availableCommands) {
    if (inputLower.startsWith(cmd.replace(" ", ""))) {
      return {
        original: input,
        suggestion: cmd,
        score: 0.8,
        description: commandDescriptions[cmd] || "No description",
      };
    }
  }

  return null;
}

function generateSuggestionEmbed(input) {
  const suggestion = findSimilarCommand(input);

  if (!suggestion) {
    return {
      color: 0xffa500,
      title: "❓ Command Tidak Dikenali",
      description:
        `Command \`${input}\` tidak ditemukan.\n\n` +
        "Ketik `!prts help` untuk melihat daftar command yang tersedia.",
      fields: [
        {
          name: "💡 Command Populer",
          value:
            "• `!prts help` - Lihat semua command\n" +
            "• `!prts info` - Informasi bot dan GitHub\n" +
            "• `!prts remind <waktu> | <pesan>` - Buat reminder\n" +
            "• `!prts search <query>` - Cari artikel\n" +
            "• `!prts reminders` - Lihat reminder aktif",
        },
      ],
      footer: { text: "Tip: Pastikan tidak ada typo dalam command" },
    };
  }

  const confidence = suggestion.score >= 0.7 ? "Tinggi" : "Sedang";
  const emoji = suggestion.score >= 0.7 ? "✅" : "🤔";

  return {
    color: 0x00a8ff,
    title: `${emoji} Mungkin Maksud Anda?`,
    description: `Command \`${suggestion.original}\` tidak ditemukan.`,
    fields: [
      {
        name: "💡 Saran Command",
        value:
          `\`!prts ${suggestion.suggestion}\`\n` +
          `📝 ${suggestion.description}\n` +
          `🎯 Confidence: ${confidence} (${Math.round(
            suggestion.score * 100
          )}%)`,
        inline: false,
      },
      {
        name: "📚 Command Lainnya",
        value:
          "• `!prts help` - Lihat semua command\n" +
          "• `!prts info` - Informasi bot dan GitHub",
        inline: false,
      },
    ],
    footer: { text: "Tip: Periksa ejaan command Anda" },
  };
}

module.exports = {
  findSimilarCommand,
  generateSuggestionEmbed,
  availableCommands,
};
