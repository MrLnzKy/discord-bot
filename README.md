# 🤖 Discord Bot PRTS v1.5

PRTS (Personalized Resilience Transition System) adalah bot Discord multifungsi yang ditenagai oleh AI (Groq Llama 3.3). Bot ini mengombinasikan asisten percakapan cerdas dengan sistem manajemen logistik seperti reminder, pencarian Google, kalkulator, dan integrasi game build.

![Discord.js](https://img.shields.io/badge/discord.js-v14-blue)
![Node.js](https://img.shields.io/badge/node.js-v20-green)
![Groq AI](https://img.shields.io/badge/AI-Groq--Llama3.3-orange)
![License](https://img.shields.io/badge/license-MIT-orange)

---

## ✨ Fitur Unggulan

### 🧠 Priestess AI Core (Natural Language)

- **Natural Interaction**: Berinteraksi dengan PRTS tanpa harus menghafal command kaku.
- **Personality Driven**: Menggunakan kepribadian "Priestess"—asisten yang tenang, bijak, dan solutif.
- **Tool Calling**: AI dapat langsung menggunakan tool (Reminder, Search, Kalkulator) berdasarkan permintaan percakapan kamu.
- **Persistent Memory**: Riwayat percakapan disimpan secara permanen di `src/data/conversations.json`, sehingga ingatan bot tidak hilang saat restart.

### ⏰ Smart & Persistent Reminder

- **AI-Generated Reminders**: "PRTS, ingetin besok jam 8 pagi beli kopi" — Selesai!
- **Auto-Snooze**: Jika tidak dikonfirmasi dengan reaction ✅, bot akan mengingatkan kembali setiap 2 menit.
- **Broadcasting**: Bisa membuatkan reminder untuk orang lain dengan tagging @user.

### 🛠️ Developer & System Diagnostics

- **Show Memory**: Lihat status penggunaan memori chatbot per channel secara privat.
- **Live Status**: Pantau uptime bot, penggunaan RAM sistem, hingga sisa kuota (Rate Limit) Groq API secara real-time.
- **Enhanced Error Alerts**: Notifikasi ganda saat terjadi error—Tag di server dan detail teknis via DM ke Developer.

### 🌐 Utility & Game Modules

- **Google Search**: Pencarian informasi web dengan ringkasan AI.
- **Image Detection**: Analisis objek dalam gambar menggunakan Machine Learning.
- **Game Builds**: Gambar build karakter untuk _Wuthering Waves_ (WW) & _Punishing Gray Raven_ (PGR).

---

## 📋 Daftar Command Utama

| Command                    | Deskripsi                                                  | Target          |
| :------------------------- | :--------------------------------------------------------- | :-------------- |
| `!prts <pesan>`            | Mengobrol/Meminta bantuan natural (Reminder/Search/Hitung) | Publik          |
| `!prts help`               | Menu bantuan ringkas dan modern                            | Publik          |
| `!prts reminders`          | Menampilkan daftar reminder aktif                          | Publik          |
| `!prts remind delete <id>` | Menghapus reminder berdasarkan ID                          | Publik          |
| `!prts sum`                | Merangkum percakapan terakhir di channel                   | Publik          |
| `!prts clear`              | Menghapus ingatan chatbot di channel ini                   | Developer/Admin |
| `!prts showMemory`         | [RESTRICTED] Diagnostik memori channel (Via DM)            | Developer       |
| `!prts showStatus`         | [RESTRICTED] Status sistem & Groq API (Via DM)             | Developer       |

---

## 🚀 Instalasi Cepat

### Prerequisites

- Node.js v20.x
- Groq API Key
- Google Custom Search API Key

### Langkah-langkah

1. **Clone & Install**:
   ```bash
   git clone https://github.com/MrlnzKy/discord-bot-prts.git
   cd discord-bot-prts
   npm install
   ```
2. **Setup .env**:
   ```env
   DISCORD_TOKEN=...
   GROQ_API_KEY=...
   GOOGLE_API_KEY=...
   GOOGLE_CX=...
   DEVELOPER_ID=....
   ```
3. **Run**:
   ```bash
   npm run dev  # Mode Development
   # atau
   npm start    # Mode Production
   ```

---

## 📁 Arsitektur Data & Struktur

```
src/
├── commands/        # Input routing & logic command
├── features/        # Modul fitur (AI, Reminder, Search, Game)
│   └── chatbot/     # Conversation Manager & Persistence
├── utils/           # Helper (Handler, Suggester, Logger)
├── data/            # Local JSON Database
│   ├── reminders.json
│   └── conversations.json
└── app.js           # Entry Point
```

---

## 🔧 Penanganan Masalah (Troubleshooting)

- **Akses Ditolak**: Pastikan `DEVELOPER_ID` di `.env` sudah sesuai dengan ID Discord kamu untuk memanggil command diagnostik.
- **AI Tidak Membalas**: Cek sisa kuota (tokens) menggunakan `!prts showStatus`.
- **Memory Hilang**: Periksa apakah file `conversations.json` memiliki ijin tulis (write permission).

---

## 🤝 Kontribusi & Lisensi

Project ini berlisensi **MIT**. Kontribusi sangat terbuka melalui Pull Request!

**Author**: Lanzsky (PRTS Project Lead)

- GitHub: [@MrlnzKy](https://github.com/MrlnzKy)
- Discord: lanzsky#0000

---

⭐ **Star repository ini jika PRTS membantu pekerjaanmu!**
