// Load environment variables
require('dotenv').config();

module.exports = {
  telegramToken: process.env.TELEGRAM_TOKEN,
  googleSheetId: process.env.GOOGLE_SHEET_ID,
  groqApiKey: process.env.GROQ_API_KEY
};