/**
 * Configuration file for Telegram Bot
 * 
 * To set up your Telegram bot:
 * 1. Message @BotFather on Telegram
 * 2. Create a new bot with /newbot command
 * 3. Copy the bot token and replace YOUR_BOT_TOKEN_HERE
 * 4. To get your chat ID:
 *    - Send a message to your bot
 *    - Visit: https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates
 *    - Look for "chat":{"id": YOUR_CHAT_ID}
 * 5. Replace YOUR_CHAT_ID_HERE with your actual chat ID
 */

export const TELEGRAM_CONFIG = {
  botToken: '<YOUR_BOT_TOKEN>', // Get this from @BotFather
  chatId: '<YOUR_CHAT_ID>'      // Get this by messaging your bot and checking the chat ID
}

// Example configuration (replace with your actual values):
// export const TELEGRAM_CONFIG = {
//   botToken: '1234567890:ABCdefGHIjklMNOpqrsTUVwxyz',
//   chatId: '123456789'
// }
