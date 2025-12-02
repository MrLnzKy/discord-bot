# 🤖 Discord Bot PRTS

Bot Discord multifungsi dengan fitur **smart reminder system**, pencarian Google, kalkulator, deteksi objek, dan game build images untuk Wuthering Waves & Punishing Gray Raven.

![Discord.js](https://img.shields.io/badge/discord.js-v14-blue)
![Node.js](https://img.shields.io/badge/node.js-v20-green)
![License](https://img.shields.io/badge/license-MIT-orange)

## ✨ Fitur Utama

### ⏰ Smart Reminder System

- **3 Format Waktu**: Tanggal+Jam, Tanggal saja, atau Jam saja
- **Tag User**: Buat reminder untuk diri sendiri atau orang lain
- **Auto-Snooze**: Reminder otomatis muncul kembali setiap **2 menit** jika tidak dikonfirmasi dengan reaction ✅
- **Persistent Storage**: Reminder tersimpan di JSON file dan tidak hilang saat bot restart
- **Delete Reminder**: Hapus reminder berdasarkan ID kapan saja
- **Instant Repeat**: Tidak ada delay tambahan, reminder langsung muncul setelah timeout

### 🧠 Smart Command Suggestion

- **Fuzzy Matching**: Deteksi typo otomatis dengan algoritma string similarity
- **Confidence Score**: Tampilkan tingkat keyakinan untuk setiap saran command
- **User-Friendly**: Embed yang menarik dengan rekomendasi command yang mirip

### 🔍 Google Search

- Pencarian artikel dengan preview otomatis
- Scraping konten artikel dengan Cheerio
- Error handling untuk rate limit dan timeout
- Loading indicator untuk UX yang lebih baik

### 🧮 Kalkulator

- Operasi matematika dasar (+, -, \*, /)
- Response dengan embed yang menarik
- Validation untuk pembagian dengan nol

### 🖼️ Deteksi Objek

- Deteksi objek di gambar menggunakan ML
- Integrasi dengan Flask detection server
- Tampilkan jumlah objek terdeteksi
- Output gambar dengan bounding boxes

### 🎮 Game Build Images

- **Wuthering Waves**: Kirim gambar build character
- **Punishing Gray Raven**: Kirim gambar build berdasarkan element (dark, fire, ice, dll)
- Fuzzy search untuk nama character

## 📋 Daftar Command

### Reminder Commands

!prts remind <waktu> | <pesan> # Buat reminder untuk diri sendiri
!prts remind <waktu> | <pesan> | @user # Buat reminder untuk user lain
!prts reminders # Lihat daftar reminder aktif
!prts remind delete <id> # Hapus reminder berdasarkan ID

text

**Format Waktu:**

- `YYYY-MM-DD HH:mm` - Tanggal dan jam lengkap
  - Contoh: `2025-12-03 14:30`
- `YYYY-MM-DD` - Tanggal saja, reminder jam 00:00
  - Contoh: `2025-12-05`
- `HH:mm` - Jam saja, untuk hari yang sama
  - Contoh: `15:00`

**Contoh:**
!prts remind 2025-12-03 14:30 | Meeting dengan tim
!prts remind 2025-12-05 | Deadline laporan
!prts remind 15:00 | Minum obat
!prts remind 2025-12-03 10:00 | Stand-up meeting | @john

text

### Search & Utility

!prts search <query> # Cari artikel di Google
!prts <angka> <operator> <angka> # Kalkulator (contoh: !prts 10 + 5)
!prts detect # Deteksi objek (upload gambar bersamaan)

text

### Game Images

!prts ww <nama> # Wuthering Waves build
!prts pgr <element> <nama> # PGR build

Contoh:
!prts ww jiyan
!prts pgr dark bianca
!prts pgr fire ember

text

### Help & Info

!prts help # Tampilkan semua command
!prts help reminder # Help detail reminder
!prts # Sapa bot

text

## 🚀 Instalasi

### Prerequisites

- Node.js v20.0.0 atau lebih baru
- npm v9.0.0 atau lebih baru
- Discord Bot Token
- Google Custom Search API Key (untuk fitur search)
- Python 3.x (opsional, untuk detection server)

### Step 1: Clone Repository

git clone https://github.com/yourusername/discord-bot-prts.git
cd discord-bot-prts

text

### Step 2: Install Dependencies

npm install

text

### Step 3: Setup Environment Variables

Copy file `.env.example` dan rename menjadi `.env`, lalu isi dengan credentials Anda:

Discord Bot Token
DISCORD_TOKEN=your_discord_bot_token_here

Google Custom Search API (untuk fitur search)
GOOGLE_API_KEY=your_google_api_key_here
GOOGLE_CX=your_google_custom_search_cx_here

Detection Server (optional)
DETECTION_SERVER=http://localhost:5000

text

### Step 4: Setup Detection Server (Optional)

Jika ingin menggunakan fitur deteksi objek:
python server.py

text

### Step 5: Jalankan Bot

npm start

text

Untuk development dengan auto-reload:
npm run dev

text

## 📁 Struktur Project

```
discord-bot-prts/
├── src/
│ ├── commands/ # Command handlers
│ │ ├── calculator.js # Kalkulator command
│ │ ├── detection.js # Deteksi objek command
│ │ ├── help.js # Help menu
│ │ ├── reminder.js # Reminder commands (create, list, delete)
│ │ └── search.js # Google search command
│ │
│ ├── features/ # Feature modules
│ │ ├── images/
│ │ │ ├── pgrHandler.js # PGR build image handler
│ │ │ └── wwHandler.js # WW build image handler
│ │ ├── reminder/
│ │ │ ├── reminderManager.js # Persistent storage manager
│ │ │ ├── reminderParser.js # Date/time parser
│ │ │ └── reminderScheduler.js # Auto-snooze scheduler
│ │ └── search/
│ │ └── googleSearch.js
│ │
│ ├── utils/ # Helper functions
│ │ ├── commandHandler.js # Main command router
│ │ ├── commandSuggestion.js # Fuzzy matching untuk typo
│ │ ├── embedBuilder.js # Discord embed builder
│ │ └── logger.js # Custom logger
│ │
│ ├── config/ # Configuration files
│ │ ├── botConfig.js
│ │ └── constants.js
│ │
│ ├── data/ # Data storage
│ │ └── reminders.json # Persistent reminder storage
│ │
│ └── app.js # Main entry point
│
├── model/ # ML models & game assets
│ ├── pgr_build/
│ │ ├── dark/
│ │ ├── fire/
│ │ └── ...
│ └── ww_build/
│
├── public/temp/ # Temporary files
├── .env # Environment variables (not in git)
├── .env.example # Example env file
├── .gitignore
├── package.json
├── README.md
└── server.py # Detection server (optional)
```

text

## 🔧 Konfigurasi

### Discord Bot Setup

1. Buat aplikasi di [Discord Developer Portal](https://discord.com/developers/applications)
2. Buat Bot dan copy token
3. Enable **Message Content Intent** di Bot settings → Privileged Gateway Intents
4. Invite bot ke server dengan permissions:
   - ✅ Send Messages
   - ✅ Embed Links
   - ✅ Attach Files
   - ✅ Add Reactions
   - ✅ Read Message History
   - ✅ Mention Everyone (untuk tag user di reminder)

**OAuth2 URL Generator:**
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=274878024704&scope=bot

text

### Google Custom Search Setup

1. Buat project di [Google Cloud Console](https://console.cloud.google.com/)
2. Enable **Custom Search API**
3. Buat API Key di Credentials
4. Setup Custom Search Engine di [Programmable Search Engine](https://programmablesearchengine.google.com/)
5. Copy CX (Custom Search Engine ID)

## 📦 Dependencies

{
"axios": "^1.6.0", // HTTP client
"cheerio": "^1.0.0-rc.12", // HTML parsing untuk search
"discord.js": "^14.14.1", // Discord API wrapper
"dotenv": "^16.3.1", // Environment variables
"form-data": "^4.0.0", // Form data untuk upload
"node-schedule": "^2.1.1", // Job scheduler untuk reminder
"string-similarity": "^4.0.4" // Fuzzy matching untuk typo detection
}

text

## 🛠️ Scripts

npm start # Jalankan bot (production)
npm run dev # Jalankan dengan nodemon (auto-reload untuk development)

text

## 📝 Contoh Penggunaan

### 1. Reminder dengan Auto-Snooze

User: !prts remind 2025-12-03 14:30 | Meeting dengan tim

Bot: ✅ Reminder Berhasil Dibuat
📅 Waktu: 03/12/2025, 14:30:00
📝 Pesan: Meeting dengan tim
👤 Untuk: @User

[Saat waktu tiba - 03/12/2025, 14:30:00]
Bot: ⏰ REMINDER
Meeting dengan tim
Untuk: @User
React dengan ✅ untuk konfirmasi, atau diabaikan akan diingatkan lagi dalam 2 menit

[Jika tidak ada reaksi - 03/12/2025, 14:32:00]
Bot: ⏰ REMINDER (PENGULANGAN #1)
Meeting dengan tim
⚠️ Tidak ada reaksi, mengingatkan kembali (Percobaan #2)

[Jika tidak ada reaksi - 03/12/2025, 14:34:00]
Bot: ⏰ REMINDER (PENGULANGAN #2)
Meeting dengan tim
⚠️ Tidak ada reaksi, mengingatkan kembali (Percobaan #3)

[User klik ✅]
Bot: ✅ REMINDER DIKONFIRMASI
Meeting dengan tim
Dikonfirmasi oleh: @User

text

### 2. Smart Command Suggestion

User: !prts reminde 15:00 | Test

Bot: ✅ Mungkin Maksud Anda?
Command reminde 15:00 | Test tidak ditemukan.

text
💡 Saran Command
`!prts remind`
📝 Buat reminder baru
🎯 Confidence: Tinggi (85%)

📚 Command Lainnya
Ketik `!prts help` untuk melihat semua command
text

### 3. Delete Reminder

User: !prts reminders

Bot: 📋 Daftar Reminder Aktif
Total: 2 reminder

text

1.  Meeting dengan tim [ID: 942463]
    ⏰ 03/12/2025, 14:30:00
    👤 Untuk: @User

2.  Deadline laporan [ID: 819342]
    ⏰ 05/12/2025, 00:00:00
    👤 Untuk: @User
    User: !prts remind delete 942463

Bot: ✅ Reminder Berhasil Dihapus
Pesan: Meeting dengan tim
Waktu: 03/12/2025, 14:30:00

text

## 🐛 Troubleshooting

### Bot tidak merespon

- ✅ Pastikan **Message Content Intent** sudah enabled di Discord Developer Portal
- ✅ Cek console untuk error messages
- ✅ Verifikasi token Discord valid di file `.env`
- ✅ Pastikan bot memiliki permission yang cukup di channel

### Reminder tidak muncul setelah restart

- ✅ Pastikan file `src/data/reminders.json` tidak corrupt (harus valid JSON)
- ✅ Check console saat bot startup untuk pesan "Loaded X active reminders"
- ✅ Verifikasi waktu reminder belum expired

### Auto-snooze tidak berfungsi

- ✅ Pastikan bot masih online dan connected
- ✅ Check console untuk error messages saat collector end
- ✅ Verifikasi client reference tidak hilang

### Search tidak berfungsi

- ✅ Verifikasi `GOOGLE_API_KEY` dan `GOOGLE_CX` di `.env`
- ✅ Check quota API di Google Cloud Console
- ✅ Pastikan Custom Search API sudah enabled

### Detection tidak berfungsi

- ✅ Pastikan `server.py` sudah running di port 5000
- ✅ Verifikasi `DETECTION_SERVER` URL di `.env`
- ✅ Check Python dependencies sudah terinstall

### Command Suggestion tidak akurat

- ✅ Threshold default 0.4 (40% similarity)
- ✅ Bisa disesuaikan di `src/utils/commandSuggestion.js`

## 🎯 Roadmap & Future Features

- [ ] Database migration (SQLite/MongoDB) untuk scalability
- [ ] Reminder recurring (harian, mingguan, bulanan)
- [ ] Custom snooze duration per reminder
- [ ] Reminder priority levels
- [ ] Multi-language support
- [ ] Web dashboard untuk manage reminder
- [ ] Voice reminder notifications
- [ ] Calendar integration (Google Calendar, Outlook)

## 🤝 Contributing

Contributions are welcome! Silakan ikuti langkah berikut:

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Coding Standards

- Gunakan ES6+ syntax
- Tambahkan comment untuk function yang complex
- Test sebelum submit PR
- Follow existing code style

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👤 Author

**Your Name**

- GitHub: [@yourusername](https://github.com/yourusername)
- Discord: YourDiscord#0000

## 🙏 Acknowledgments

- [Discord.js](https://discord.js.org/) - Discord API wrapper
- [node-schedule](https://github.com/node-schedule/node-schedule) - Scheduling system untuk reminder
- [string-similarity](https://github.com/aceakash/string-similarity) - Fuzzy matching untuk command suggestion
- [Cheerio](https://cheerio.js.org/) - HTML parsing untuk web scraping
- Community contributors

## 📞 Support

Jika ada pertanyaan, bug report, atau feature request:

- 🐛 [Create an Issue](https://github.com/yourusername/discord-bot-prts/issues)
- 💬 [Discussions](https://github.com/yourusername/discord-bot-prts/discussions)
- 📧 Email: your.email@example.com

## 📊 Stats

![GitHub stars](https://img.shields.io/github/stars/yourusername/discord-bot-prts?style=social)
![GitHub forks](https://img.shields.io/github/forks/yourusername/discord-bot-prts?style=social)
![GitHub issues](https://img.shields.io/github/issues/yourusername/discord-bot-prts)
![GitHub pull requests](https://img.shields.io/github/issues-pr/yourusername/discord-bot-prts)

---

⭐ Jangan lupa star repository ini jika bermanfaat!
