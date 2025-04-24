# Order Management System

Sebuah aplikasi CRUD (Create, Read, Update, Delete) lengkap untuk manajemen order dengan fitur pencarian, filter, dan ekspor data ke Excel. Aplikasi ini terdiri dari frontend menggunakan Next.js 14 dengan React dan backend menggunakan Node.js dengan Express dan MongoDB.

## Fitur Utama

### Manajemen Order
- Daftar order dengan pagination dan sorting kolom
- Pencarian order berdasarkan nomor order
- Filter order berdasarkan rentang tanggal
- Ekspor data order ke Excel dengan filter dan sort yang sama (mendukung dataset besar hingga 5000+ records)
- Pembuatan, pengeditan, dan penghapusan order
- Tampilan jumlah produk untuk setiap order pada daftar order

### Manajemen Produk dalam Order
- Order dapat memiliki banyak produk (one-to-many relationship)
- Kalkulasi otomatis subtotal dan grand total
- Penambahan dan penghapusan produk secara dinamis dalam form

### UI/UX
- Antarmuka modern menggunakan Tailwind CSS
- Komponen yang responsif dan mudah digunakan
- Notifikasi toast untuk feedback user
- Validasi form yang komprehensif
- Filter status yang menampilkan filter dan pencarian yang aktif
- Status loading dan error yang informatif
- Dialog konfirmasi untuk tindakan penting seperti menghapus order

## Teknologi yang Digunakan

### Frontend
- Next.js 14 (App Router)
- React dengan TypeScript
- Tailwind CSS untuk styling
- React Hook Form dengan Zod untuk validasi
- Tanstack / React Query untuk data fetching
- Shadcn UI untuk komponen UI
- Lucide React untuk icon
- Date-fns untuk manipulasi tanggal
- Sonner untuk toast notifications

### Backend
- Node.js dengan Express
- MongoDB untuk database
- Mongoose sebagai ODM
- Joi untuk validasi request
- ExcelJS untuk ekspor data ke Excel

## Struktur Database

### Collection Order
- `id` - Primary Key
- `order_no` - Nomor order yang otomatis digenerate (format: INV + YYYYMMDD + sequential number)
- `customer_name` - Nama customer
- `order_date` - Tanggal order
- `grand_total` - Total nilai order

### Collection Order Product
- `id` - Primary Key
- `order_id` - Foreign Key ke Order
- `product_name` - Nama produk
- `qty` - Kuantitas
- `price` - Harga per unit
- `subtotal` - Total harga (qty * price)

## Cara Instalasi

### Prerequisite
- Node.js (versi 18 atau lebih baru)
- npm atau yarn
- MongoDB (lokal atau cloud)

### Setup Backend

1. Clone repository backend:
```bash
git clone https://github.com/elvan/order-crud-backend-nodejs-express.git
cd order-crud-backend-nodejs-express
```

2. Install dependencies:
```bash
npm install
```

3. Buat file `.env` di root folder dengan isi:
```
MONGODB_URI=mongodb://localhost:27017/order-crud
PORT=5000
```

4. Seed database (opsional, untuk testing):
```bash
npm run seed
```

5. Jalankan aplikasi backend:
```bash
npm run dev
```

Backend akan berjalan di `http://localhost:5000`

### Setup Frontend

1. Clone repository frontend:
```bash
git clone https://github.com/elvan/order-crud-frontend-nextjs-react.git
cd order-crud-frontend-nextjs-react
```

2. Install dependencies:
```bash
npm install
```

3. Buat file `.env.local` di root folder dengan isi:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

4. Jalankan aplikasi frontend:
```bash
npm run dev
```

Frontend akan berjalan di `http://localhost:3000`

## Cara Penggunaan

### Melihat Daftar Order
1. Buka halaman utama aplikasi di `http://localhost:3000/orders`
2. Daftar order akan ditampilkan dengan pagination
3. Gunakan dropdown sort untuk mengurutkan berdasarkan kolom tertentu

### Mencari dan Filter Order
1. Gunakan form pencarian untuk mencari berdasarkan nomor order
2. Gunakan date picker untuk filter berdasarkan rentang tanggal
3. Hasil pencarian dan filter akan ditampilkan di tabel

### Membuat Order Baru
1. Klik tombol "New Order" di halaman utama
2. Isi form dengan informasi order dan produk
3. Tambahkan produk dengan klik tombol "Add Product"
4. Klik "Save Order" untuk menyimpan

### Mengedit Order
1. Klik tombol Edit pada order yang ingin diedit
2. Ubah informasi yang diperlukan pada form
3. Klik "Save Order" untuk menyimpan perubahan

### Menghapus Order
1. Klik tombol Delete pada order yang ingin dihapus
2. Konfirmasi penghapusan pada dialog yang muncul

### Ekspor ke Excel
1. Klik tombol "Export Excel" di halaman utama
2. File Excel akan otomatis didownload dengan data order saat ini
3. Jika filter atau pencarian aktif, hanya data yang sesuai yang akan diekspor
4. File Excel akan mencakup metadata seperti rentang tanggal filter, pencarian, dan pengurutan yang digunakan
5. Nama file juga akan berisi informasi filter yang digunakan (jika ada)

## Kontribusi

Untuk kontribusi, silakan fork repository ini dan buat pull request. Pastikan untuk menambahkan unit test untuk setiap fitur baru.

## Lisensi

Proyek ini dilisensikan di bawah [MIT License](LICENSE).
