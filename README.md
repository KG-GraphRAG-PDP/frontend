# UU PDP GraphRAG — Frontend

Antarmuka web untuk tanya-jawab **UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi**.
Jawaban diambil dari knowledge graph di GraphDB melalui [backend](https://github.com/KG-GraphRAG-PDP/backend)
(`POST /api/v1/query`), dan setiap fakta disertai sitasi `[G1]`, `[G2]`, … ke Pasal yang bisa diperiksa.

Desain mengikuti file Figma **"PDP GraphRAG – UI Design"** (token warna, IBM Plex, komponen, dan layar).

## Fitur

- **Beranda**: hero dengan foto gedung pengadilan, penjelasan cara kerja GraphRAG, contoh pertanyaan.
- **Chat**: jawaban markdown dengan chip sitasi yang bisa diklik, tombol Salin dan Lihat SPARQL,
  loading tiga tahap yang bisa dibatalkan, serta state error 422 / 502 / 503 / backend mati.
- **Panel Bukti**: tab Referensi (nomor Pasal + kutipan dari GraphDB), SPARQL, Data (baris mentah),
  dan Graf (IRI hasil query sebagai node).
- **Workbench SPARQL**: editor query read-only. Membutuhkan `POST /api/v1/sparql`, yang di backend
  masih berstatus *planned*; sampai endpoint itu ada, halaman menampilkan pesan yang jelas.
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

### Foto hero

Beranda memakai `public/hero-courthouse.jpg`. Kalau file itu belum ada, hero otomatis memakai
ilustrasi vektor gedung pengadilan dan siluet kota. Untuk memakai foto dari Figma: buka layer
**"Hero (foto)"** di Layar 2, ekspor gambarnya sebagai JPG (lebar ±1800 px), lalu simpan sebagai
`public/hero-courthouse.jpg`. Pastikan lisensi foto jelas bila memakai foto lain.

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
├── api/            # klien POST /api/v1/query & /api/v1/sparql, tipe respons, ApiError
├── components/     # Button, Icon, CitationChip, TopNav, Composer, SuggestionCard, ilustrasi
│   ├── chat/       # UserMessage, AnswerCard, LoadingCard, ErrorCard, NoticeCard, ChatThread
│   └── evidence/   # EvidencePanel, ReferenceItem, GraphView
├── hooks/          # useChat (kirim/batal/coba lagi), useImageAvailable
├── lib/            # IRI -> "Pasal 51 ayat (1)", format waktu, data panel bukti
├── pages/          # HomePage, ChatPage, WorkbenchPage
└── styles/         # tokens.css (design token Figma), global.css (text style)
```

Konten jawaban adalah informasi hukum, bukan nasihat hukum.
