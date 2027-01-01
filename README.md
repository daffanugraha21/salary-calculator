# Gajian — Kalkulator Gaji

Aplikasi satu halaman untuk memperkirakan penghasilan payroll. Pengaturan, kehadiran, training, bonus, potongan, dan hasil perhitungan tersimpan selama tab browser masih aktif.

## Menjalankan aplikasi

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Pemeriksaan

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Struktur source

```text
src/
├── app/                   # App Router entry, layout, dan stylesheet global
├── components/
│   ├── payroll/           # Pengaturan, kehadiran, earnings, deductions
│   └── result/            # Ringkasan dan rata-rata gaji
├── constants/             # Nilai default dan opsi tetap payroll
├── hooks/                 # State payroll dan adapter sessionStorage
├── lib/
│   ├── calculations/      # Periode, hari kerja, dan perhitungan gaji murni
│   ├── currency.ts        # Formatter IDR
│   └── storage.ts         # Validasi snapshot dan adapter browser storage
└── types/                 # Tipe payroll yang dipakai lintas komponen
```

## Perilaku data

Data hanya disimpan di `sessionStorage`. Snapshot lama atau tidak valid dinormalisasi saat dibaca. Nilai default yang sama digunakan sebagai snapshot server untuk menghindari perbedaan markup saat hydration; data sesi diterapkan setelah snapshot browser tersedia.

Perhitungan payroll berada di `src/lib/calculations/payroll.ts`. Kalender menghitung hari kerja sesuai pilihan 5, 6, atau 7 hari per minggu. Aplikasi tidak memakai API eksternal atau database.
