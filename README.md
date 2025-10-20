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

## Setting up Google Sheets API

To use this bot with Google Sheets, you'll need to:

1. Create a Google Cloud Project
2. Enable the Google Sheets API
3. Create a Service Account
4. Download the credentials JSON file
5. Share your Google Sheet with the service account email
6. Add the credentials to your config directory as `credentials.json`

**Important: Do not commit the credentials.json file or .env file to version control. These contain sensitive information.**

To set up the `credentials.json` file:
1. Create a `config` directory in your project root
2. Add your Google Service Account credentials as `config/credentials.json`
3. The structure should match the Google Service Account format with fields like `type`, `project_id`, `private_key`, `client_email`, etc.

Example format:
```json
{
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "your-private-key-id",
  "private_key": "-----BEGIN PRIVATE KEY-----\n[...]\n-----END PRIVATE KEY-----\n",
  "client_email": "your-service-account@your-project.iam.gserviceaccount.com",
  "client_id": "your-client-id",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/your-service-account@your-project.iam.gserviceaccount.com",
  "universe_domain": "googleapis.com"
}
```