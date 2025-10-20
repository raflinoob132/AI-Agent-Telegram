const helpMessage = `
📚 *Daftar Perintah AI Retail Assistant*:

• "Tambah barang [nama] [jumlah] [unit] harga modal [harga_modal] harga jual [harga_jual]" 
  - Contoh: "Tambah barang Aqua 10 dus harga modal 30000 harga jual 40000"
  - Contoh: "Tambah barang Indomie 2 lusin harga modal 240000 harga jual 270000"
  
• "Tambah barang [nama] [jumlah] [unit]" (jika barang sudah ada, harga tidak perlu diulang)
  - Contoh: "Tambah barang Aqua 5 dus"

• "Ubah harga [nama_barang] harga modal [harga_modal] harga jual [harga_jual]"
  - Contoh: "Ubah harga Aqua harga modal 32000 harga jual 42000"

• "Terjual [nama_barang] [jumlah] [unit]"
  - Contoh: "Terjual Aqua 5 pcs"
  - Contoh: "Terjual Indomie 1 lusin"

• "Tampilkan stok"
  - Menampilkan semua barang dalam stok

• "Hapus item [nama_barang]"
  - Contoh: "Hapus item Indomie"

• "Laporan hari ini" atau "Report hari ini"
  - Menampilkan laporan keuangan hari ini

• "Laporan minggu ini" atau "Report minggu ini"
  - Menampilkan laporan keuangan minggu ini

• "Laporan bulan ini" atau "Report bulan ini"
  - Menampilkan laporan keuangan bulan ini

• "Barang apa yang paling laku bulan ini?"
  - Menampilkan barang terlaris bulan ini

• "Berapa laba total minggu ini?"
  - Menampilkan total laba minggu ini

• /help
  - Menampilkan daftar perintah ini

• /start
  - Memulai bot

Silakan kirimkan perintah Anda sesuai contoh di atas!
`;

module.exports = { helpMessage };