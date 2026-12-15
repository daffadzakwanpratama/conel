---
description: Aturan pengembangan, konsistensi lintas halaman, standar layer, dan checklist anti-bug untuk proyek web CONEL.
---

# CONEL — Aturan Pengembangan & Anti-Bug

Setiap revisi, perbaikan, atau penambahan fitur di repositori ini **wajib** mengikuti aturan berikut agar kode tetap bersih, konsisten antar halaman, dan bebas regresi.

---

## 1. Peta Struktur & Penempatan Kode
- **HTML (Root):** `index.html`, `pricing.html`, dan halaman produk masa depan (mis. `workspace.html`, `learn.html`, `flow.html`).
- **CSS (`assets/css/`):**
  - `base/tokens-and-reset.css` — Token warna/font, reset dasar, `.scroll-canvas`, dan utilitas mikro bersama (`.works-dummy-badge`, `.wp-led`, `.works-disc-sq`).
  - `components/` — Komponen lintas halaman (`navbar.css`, `footer.css`).
  - `sections/` — Khusus section di `index.html` (`hero.css`, `feature-split.css`, `what-we-build.css`, `client-works.css`, `closing-cta.css`).
  - `pages/` — Khusus halaman non-beranda (`pricing.css`, dll.).
- **JS (`assets/js/`):**
  - `modules/` — Fitur reusable (`navbar.js`, `pixel-matrix.js`, `cursor.js`, dll.).
  - `pages/` — Entry point per halaman (`home.js`, `pricing.js`).
- **Halaman non-beranda** (seperti `pricing.html`) **tidak boleh** memuat `main.css` (yang menarik semua CSS section beranda). Muat langsung lewat `<link rel="stylesheet">` paralel: `tokens-and-reset.css`, `navbar.css`, `footer.css`, dan `pages/<nama>.css`.

---

## 2. Konsistensi Lintas Halaman (Wajib Sinkron)
- **Navbar, Mobile Drawer, & Footer:** Setiap perubahan teks, struktur, link, atau gaya pada Navbar/Footer **wajib diterapkan serentak** ke seluruh file HTML (`index.html`, `pricing.html`, dst.).
- **Logo Beranda (Navbar):**
  - Selalu gunakan aset resmi `./assets/brand/logo/conel-logo-light.png` di dalam `.nav-brand-cell > .nav-brand-link > img.nav-brand-logo`.
  - **Dilarang** membuat ulang logo dengan inline SVG panjang, layer fixed terpisah, atau kotak CSS tiruan.
- **Menu Placeholder (Belum Ada Halaman):**
  - Item yang belum memiliki halaman tersendiri (seperti `PRODUCTS`, `CONEL WORKSPACE`, `CONEL LEARN`, `CONEL FLOW`) **tidak boleh diberi `href` dummy** (`#` atau `#products`). Gunakan `<a>` tanpa `href` + `aria-disabled="true"` (dan `tabindex="0"` untuk trigger dropdown) hingga halamannya benar-benar tersedia.
- **Identitas Brand:** Ikuti panduan di `assets/brand/BRAND.md` (aksen Ember `#F04E23` maksimal 5–10% layout, latar flat `#FFFFFF` / `#0E0E10`, tipografi Inter Tight + IBM Plex Mono).

---

## 3. Standar Layer (`z-index`)
Gunakan skala baku berikut agar tidak terjadi bentrok atau penumpukan layer:

| `z-index` | Peruntukan |
|---|---|
| `0` | `.paper-grain` dan canvas latar dalam section |
| `1` | `.drafting-grid` |
| `2–5` | Konten internal section & `.scroll-canvas` (`5`) |
| `10` | Wrapper section utama & footer |
| `48` | `.nav-mobile-drawer` |
| `50` | `.docked-topbar` |
| `60` | `.nav-dropdown` |
| `100` | `.nav-cursor-sq` (hindari nilai ekstrem seperti `9999`) |

---

## 4. Aturan Anti Dead Code
- Setiap menghapus atau mengganti elemen/fitur di HTML, **wajib langsung membersihkan** di sesi yang sama:
  - Selector CSS, variabel `--*`, dan `@keyframes` yang tidak lagi terpakai.
  - Referensi DOM (`getElementById`, `querySelector`), variabel, dan event listener terkait di JS.
- Jangan meninggalkan state class yatim (seperti `is-loading`, `is-awaiting-scroll`, `is-dark-section`) jika tidak ada mekanisme aktif yang menambahkannya.

---

## 5. Performa & Aksesibilitas
- Listener `scroll` wajib menggunakan throttle `requestAnimationFrame` dan opsi `{ passive: true }`.
- Animasi berkala (`setInterval` / loop `rAF`) pada section harus berhenti saat tab tidak aktif (`document.hidden`) **dan** saat section di luar viewport (`IntersectionObserver`).
- Hindari `will-change: filter` secara permanen; batasi `will-change` ke `opacity, transform` bila benar-benar diperlukan.
- Setiap `<img>` wajib memiliki atribut `alt`, setiap `href="#id"` wajib memiliki elemen target dengan `id` yang valid di halaman, dan link `target="_blank"` wajib memiliki `rel="noopener noreferrer"`.

---

## 6. Checklist Verifikasi Sebelum Selesai / Commit
Sebelum menyatakan tugas selesai atau melakukan `git commit`:
1. Jalankan `node --check <file>` pada setiap file `.js` yang diubah.
2. Pastikan tidak ada link `#anchor` mati, path lokal `src`/`href` yang tidak ada di disk, atau ID duplikat di HTML.
3. Jika mengubah Navbar/Footer, pastikan semua file HTML sudah sinkron.
4. Jangan meng-commit folder `progress-notes/` (tetap diabaikan oleh `.gitignore`).
5. Pisahkan commit secara logis (CSS / JS / HTML atau per fitur) saat diminta push ke GitHub.
