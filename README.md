# Telegram Retail Bot

A Telegram bot for managing retail operations using Google Sheets as a database.

## Features

- Add new items to inventory
- Delete items from inventory
- Check current stock levels
- Generate profit reports
- Calculate total values
- Process sales transactions
- Merge duplicate items
- Help command for user guidance

## Commands

- `/additem` - Add new items to the inventory
- `/deleteitem` - Remove items from the inventory
- `/stock` - Check current stock levels
- `/profit` - Get profit reports
- `/total` - Calculate total inventory values
- `/report` - Generate detailed reports
- `/sell` - Process sales transactions
- `/merge` - Merge duplicate items
- `/help` - Display help information

## Tech Stack

- Node.js
- Telegram Bot API
- Google Sheets API
- Groq AI (for natural language processing)

## Setup

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up your Telegram bot token and Google Sheets credentials in the `.env` file
4. Run the bot: `node index.js`

## Environment Variables

The following environment variables need to be set in a `.env` file:

- `TELEGRAM_BOT_TOKEN` - Your Telegram bot token
- `GOOGLE_SHEET_ID` - ID of your Google Sheet
- `GOOGLE_SERVICE_ACCOUNT_EMAIL` - Service account email for Google Sheets
- `GOOGLE_PRIVATE_KEY` - Private key for Google service account
- `GROQ_API_KEY` - API key for Groq AI