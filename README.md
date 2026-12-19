# UU PDP GraphRAG — Frontend

Antarmuka web untuk tanya-jawab **UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi**.
Backend menjawab melalui `POST /api/v1/query`. Sitasi `[G1]` merujuk ke hasil GraphDB, sedangkan
`[W1]` merujuk ke metadata dokumen dari Wikidata saat sumber itu aktif.

Desain mengikuti file Figma **"PDP GraphRAG – UI Design"** (token warna, IBM Plex, komponen, dan layar).

## Fitur

- **Beranda**: hero dengan foto gedung pengadilan, penjelasan cara kerja GraphRAG, contoh pertanyaan.
- **Chat**: jawaban markdown dengan chip sitasi yang bisa diklik, tombol Salin dan Lihat SPARQL,
  loading tiga tahap yang bisa dibatalkan, serta state error 422 / 502 / 503 / backend mati.
- **Panel Bukti** menampilkan referensi, SPARQL, baris hasil per sumber, dan peringatan sumber.
  Diagram IRI menjelaskan sumber daya yang muncul pada baris hasil GraphDB.
- **Jelajahi Entitas** memakai `GET /api/v1/entities` untuk pencarian label, filter kelas, dan paginasi.
  Detail dari `GET /api/v1/entities/detail` memperlihatkan properti dan rujukan masuk. Buka detail
  dari hasil pencarian, relasi antarentitas, atau kartu sitasi Chat.
- **Workbench SPARQL** memakai `POST /api/v1/sparql`. Hasil `SELECT` tampil sebagai tabel,
  `ASK` sebagai nilai boolean, dan `CONSTRUCT` serta `DESCRIBE` sebagai JSON-LD.
- Tanpa riwayat dan tanpa status server: percakapan hanya ada di memori tab, sesuai backend yang
  tidak menyimpan riwayat (setiap pertanyaan dijawab terpisah).

## Menjalankan

Butuh Node.js 20+ dan backend yang sudah berjalan (lihat README backend).

```bash
npm install
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
npm run dev                 # http://localhost:5173
```

| Variabel | Default | Keterangan |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000` | Alamat backend FastAPI |

Backend secara default mengizinkan CORS dari `http://localhost:5173`, jadi tidak perlu pengaturan
tambahan. Kalau frontend dijalankan di alamat lain, tambahkan alamat itu ke `API__CORS_ORIGINS` di
`.env` backend.

Jelajahi Entitas dan Workbench hanya memerlukan GraphDB aktif. Untuk akses Workbench langsung dari
browser pada demo lokal, aktifkan `API__DIRECT_SPARQL_ENABLED` dan biarkan `API__API_KEY` kosong.
Chat memerlukan model dan API key Gemini di backend.

### Path halaman

- `/` membuka beranda dan Chat.
- `/entitas` membuka pencarian. `/entitas?uri=...` membuka detail entitas langsung.
- `/sparql` membuka Workbench.

Tautan detail menyimpan IRI sebagai parameter URL yang sudah dikodekan. Untuk hosting statis,
arahkan permintaan path halaman seperti `/entitas` dan `/sparql` ke `index.html` agar tautan
langsung dan refresh bekerja.

### Foto hero

Beranda memakai `public/hero-courthouse.jpg` (1792×768, ±176 KB), yaitu foto gedung pengadilan
yang dibuat dengan Figma AI di file desain. Kalau file itu dihapus, hero otomatis memakai ilustrasi
vektor gedung pengadilan dan siluet kota. Untuk menggantinya dengan foto lain, timpa file tersebut
(pastikan lisensinya jelas).

## Skrip

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan dengan HMR |
| `npm run build` | Type-check lalu build produksi ke `dist/` |
| `npm run preview` | Menjalankan hasil build |
| `npm run lint` | ESLint |

## Struktur

```
src/
├── api/            # klien chat, SPARQL, dan penjelajah entitas
├── components/     # Button, Icon, CitationChip, TopNav, Composer, SuggestionCard, ilustrasi
│   ├── chat/       # UserMessage, AnswerCard, LoadingCard, ErrorCard, NoticeCard, ChatThread
│   └── evidence/   # EvidencePanel, ReferenceItem, GraphView
├── hooks/          # request chat dan penjelajah, pemuatan gambar
├── lib/            # IRI -> "Pasal 51 ayat (1)", format waktu, data panel bukti
├── pages/          # HomePage, ChatPage, WorkbenchPage
└── styles/         # tokens.css (design token Figma), global.css (text style)
```

Konten jawaban adalah informasi hukum, bukan nasihat hukum.
