# Perchick Store

Platform katalog dan manajemen produk olahan ayam siap masak (frozen food) untuk **Perchick**, terdiri dari aplikasi frontend (`perchick-store`) dan REST API backend (`perchick-api`).

## Struktur Proyek

### 1. Frontend — `perchick-store`
Aplikasi web berbasis **Next.js** (React + TypeScript + Tailwind CSS) yang menyediakan:
- **Halaman Utama**: Menampilkan produk unggulan dan informasi brand Perchick.
- **Katalog & Detail Produk**: Pencarian produk, filter kategori, pengurutan (populer, rating, harga), serta pemesanan langsung via WhatsApp.
- **Admin Manajemen Produk** (`/product-managements`): Antarmuka CRUD untuk menambah, mengubah, dan menghapus produk.

Menjalankan frontend:
```bash
cd perchick-store
npm install
npm run dev
```

### 2. Backend — `perchick-api`
REST API berbasis **NestJS** (TypeScript) dengan **Prisma ORM** dan database **PostgreSQL** lokal yang menyediakan:
- **CRUD Kategori** (`/categories`) dan **CRUD Produk** (`/products`).
- **Endpoint Lanjutan**: Filter berdasarkan kategori (`/products/category/:categoryId`), pencarian (`/products/search?q=...`), produk unggulan (`/products/featured`), serta pengurutan melalui query parameter (`?category=&search=&sort=`).

Menjalankan backend:
```bash
cd perchick-api
npm install
npx prisma migrate dev
node prisma/seed.ts
npm run start:dev
```
Server backend berjalan secara default di `http://localhost:8000`.

## Bab 12 — Testing & Optimisasi Performa

### 1. Unit Testing (Vitest — Pola Arrange-Act-Assert)
Menjalankan unit test frontend:
```bash
cd perchick-store
npm test
```

Fungsi murni yang diuji:
1. **`formatRupiah(amount)`** (`perchick-store/src/lib/utils.ts`)
   - *Seharusnya*: Memformat angka `>= 0` menjadi string Rupiah (`Rp 42.000`), termasuk nilai `0` (`Rp 0`).
   - *Tidak seharusnya*: Menerima angka negatif atau `NaN`/`Infinity` (melempar `Error`).
2. **`calculateOrderTotal(price, quantity, stock)`** (`perchick-store/src/lib/product-logic.ts`)
   - *Seharusnya*: Mengembalikan `price * quantity` jika `price >= 0`, `quantity` bilangan bulat `>= 1`, dan `quantity <= stock`.
   - *Tidak seharusnya*: Menerima `quantity <= 0`, desimal, `price < 0`, atau `quantity > stock` (melempar `Error`).
3. **`validateProductForm(data)`** (`perchick-store/src/lib/product-logic.ts`)
   - *Seharusnya*: Mengembalikan `{ valid: true, errors: {} }` jika seluruh field wajib valid (termasuk batas tepi `stock === 0`).
   - *Tidak seharusnya*: Meloloskan nama < 3 karakter, kategori/berat kosong, `price <= 0`, `stock < 0`, URL gambar tidak valid, atau deskripsi < 10 karakter.

### 2. Optimisasi Performa Frontend
- **Optimisasi Gambar**: Mengaktifkan format `AVIF` & `WebP` di `next.config.ts`, menambahkan `sizes` presisi pada hero image (`HomeView`), serta `loading="lazy"` + `sizes` pada kartu produk (`ProductCard`) dan thumbnail admin.
- **Menghindari Render Ulang Berlebihan**: Membungkus `ProductCard` dengan `React.memo`, serta memakai `useMemo` (`topProducts`, `visibleProducts`) dan `useCallback` (`handleLoadMore`, `handleReset`).
- **Debouncing Input Pencarian**: Menerapkan debounce `250ms` pada `searchQuery` di `ProductsView` agar tidak mengirim request API di setiap ketikan.
- **Pagination / Load More**: Membatasi tampilan awal katalog menjadi 4 produk per batch (`PAGE_SIZE = 4`) dengan tombol **Muat Lebih Banyak**.

### 3. Dokumentasi Screenshot (`docs/screenshots/`)
Simpan hasil screenshot pada folder `docs/screenshots/`:
- `unit-test.png` — Hasil eksekusi `npm test` (Vitest) yang seluruhnya lulus (hijau).
- `lighthouse-before.png` — Hasil audit Lighthouse halaman utama (`/`) sebelum optimisasi.
- `lighthouse-after.png` — Hasil audit Lighthouse halaman utama (`/`) setelah optimisasi.
- `desktop-view.png` — Tampilan halaman aplikasi pada layar desktop.
- `mobile-view.png` — Tampilan halaman aplikasi pada layar mobile (DevTools responsive).
