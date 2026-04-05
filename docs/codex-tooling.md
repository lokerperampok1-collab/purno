# Codex Skill dan MCP Workflow

Dokumen ini menjelaskan tooling Codex yang dipakai untuk project `E:\purno`.

## Skill yang Dipasang

Skill global aktif di `C:\Users\mantap123\.codex\skills`:

- `frontend-skill`
- `playwright`
- `playwright-interactive`
- `screenshot`
- `security-best-practices`
- `figma`
- `figma-implement-design`
- `doc`

Setelah skill baru diinstall, restart Codex agar skill tersedia di session baru.

## Kapan Pakai Skill

- `frontend-skill`: implementasi UI `Next.js`, refactor komponen, styling, dan app-router work.
- `playwright`: automasi browser dari terminal untuk smoke test, flow checkout, dan debugging regressions.
- `playwright-interactive`: inspeksi halaman yang butuh kontrol browser lebih langsung saat menyamakan fidelity UI dengan situs referensi.
- `screenshot`: capture visual sebelum/sesudah perubahan atau saat butuh membandingkan hasil layout.
- `security-best-practices`: review alur cart, checkout, persistence order, live fetch, dan surface area yang menyentuh input user.
- `figma` dan `figma-implement-design`: opsional; dipakai hanya kalau desain berpindah ke Figma.
- `doc`: hanya untuk pekerjaan dokumen, bukan workflow utama website.

## MCP yang Relevan

Global Codex config saat ini sudah memuat MCP berikut:

- `playwright`: MCP utama untuk project ini
- `figma`: MCP opsional dan biasanya butuh auth/akses desain
- `paper`, `notion`, `linear`: ada di config global tetapi bukan bagian workflow standar repo ini

Untuk project ini, workflow yang disarankan:

1. Gunakan `frontend-skill` untuk implementasi UI atau perubahan frontend besar.
2. Jalankan `npm run mcp:playwright` jika butuh browser automation via MCP.
3. Gunakan `playwright` atau `playwright-interactive` untuk validasi flow dan inspeksi UI.
4. Gunakan `screenshot` saat butuh bukti visual atau perbandingan fidelity.
5. Gunakan `security-best-practices` saat review checkout, API, dan input handling.

## Script Project yang Distandarkan

```bash
npm run pw:install
npm run e2e
npm run mcp:playwright
```

- `npm run pw:install` menginstall Chromium Playwright ke folder `.playwright`.
- `npm run e2e` menjalankan smoke/regression test berbasis Playwright.
- `npm run mcp:playwright` menjalankan `playwright-mcp` dengan browser path lokal project.

## Catatan Operasional

- `playwright` adalah MCP utama. Kalau browser MCP perlu dijalankan manual, pakai script repo di atas agar path browser konsisten.
- `figma` tetap opsional; jangan jadikan dependency implementasi kecuali desain resmi memang berasal dari Figma.
- Tidak ada tooling deploy tambahan yang dipasang untuk repo ini saat ini.
- Dokumentasi ini hanya mengatur workflow developer; tidak mengubah API runtime atau behavior aplikasi.
