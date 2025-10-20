const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

async function processUserQuery(userMessage) {
  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `Anda adalah asisten AI Retail Assistant yang canggih. Tugas Anda adalah memahami perintah pengguna dan mengembalikan JSON yang berisi aksi yang sesuai. Format JSON harus sesuai dengan skema berikut:
          
          {
            "action": "add_item|sell_item|get_stock|get_profit|get_report|merge_item|update_price",
            "item_name": "nama barang (untuk action=add_item, sell_item, merge_item, update_price)",
            "quantity": "jumlah barang (untuk action=add_item, sell_item) - opsional untuk update_price",
            "cost_price": "harga modal (untuk action=add_item, update_price) - opsional untuk add_item jika barang sudah ada",
            "sell_price": "harga jual (untuk action=add_item, update_price) - opsional untuk add_item jika barang sudah ada",
            "unit": "satuan barang (misal: pcs, dus, lusin, kg, dll) - opsional"
          }
          
          Contoh respons yang valid:
          - Untuk "Tambah barang Aqua 10 dus harga modal 30000 harga jual 40000": {"action": "add_item", "item_name": "Aqua", "quantity": 10, "cost_price": 30000, "sell_price": 40000, "unit": "dus"}
          - Untuk "Tambah barang Aqua 5 dus" (jika Aqua sudah ada, tanpa harga): {"action": "add_item", "item_name": "Aqua", "quantity": 5, "unit": "dus"}
          - Untuk "Tambah barang Indomie 2 lusin harga modal 240000 harga jual 270000": {"action": "add_item", "item_name": "Indomie", "quantity": 2, "cost_price": 240000, "sell_price": 270000, "unit": "lusin"}
          - Untuk "Ubah harga Aqua harga modal 32000 harga jual 42000": {"action": "update_price", "item_name": "Aqua", "cost_price": 32000, "sell_price": 42000}
          - Untuk "Terjual Aqua 5 pcs": {"action": "sell_item", "item_name": "Aqua", "quantity": 5, "unit": "pcs"}
          - Untuk "Tampilkan stok": {"action": "get_stock"}
          - Untuk "Laporan hari ini": {"action": "get_report", "period": "today"}
          - Untuk "Laporan bulan ini": {"action": "get_report", "period": "month"}
          - Untuk "Barang apa yang paling laku bulan ini?": {"action": "get_profit", "report_type": "top_selling", "period": "month"}
          - Untuk "Berapa laba total minggu ini?": {"action": "get_profit", "report_type": "total", "period": "week"}
          
          Hanya kembalikan JSON tanpa penjelasan tambahan.`
        },
        {
          role: "user",
          content: userMessage
        }
      ],
      model: "llama-3.1-8b-instant", // Using a currently supported Groq model
      response_format: { type: "json_object" }
    });

    const responseContent = chatCompletion.choices[0].message.content;
    const parsedResponse = JSON.parse(responseContent);
    
    return parsedResponse;
  } catch (error) {
    console.error('Error processing user query with Groq:', error);
    return null;
  }
}

module.exports = { processUserQuery };