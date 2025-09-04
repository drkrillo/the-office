import { executeTask } from '@dcl/sdk/ecs'

/**
 * Telegram Bot Service
 * Handles sending messages via Telegram Bot API
 */

export interface TelegramConfig {
  botToken: string
  chatId: string
}

export interface TelegramResponse {
  success: boolean
  message?: string
  error?: string
}

export class TelegramService {
  private config: TelegramConfig
  private apiUrl: string

  constructor(config: TelegramConfig) {
    this.config = config
    this.apiUrl = `https://api.telegram.org/bot${config.botToken}`
  }

  /**
   * Send a message to the configured Telegram chat
   */
  async sendMessage(text: string): Promise<TelegramResponse> {
    return new Promise((resolve) => {
      executeTask(async () => {
        try {
          const response = await fetch(`${this.apiUrl}/sendMessage`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              chat_id: this.config.chatId,
              text: text,
              parse_mode: 'HTML'
            })
          })

          const data = await response.json()

          if (response.ok && data.ok) {
            resolve({
              success: true,
              message: 'Message sent successfully!'
            })
          } else {
            resolve({
              success: false,
              error: data.description || 'Failed to send message'
            })
          }
        } catch (error) {
          resolve({
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred'
          })
        }
      })
    })
  }

  /**
   * Test the bot connection
   */
  async testConnection(): Promise<TelegramResponse> {
    return new Promise((resolve) => {
      executeTask(async () => {
        try {
          const response = await fetch(`${this.apiUrl}/getMe`)
          const data = await response.json()

          if (response.ok && data.ok) {
            resolve({
              success: true,
              message: `Bot connected: ${data.result.first_name} (@${data.result.username})`
            })
          } else {
            resolve({
              success: false,
              error: data.description || 'Failed to connect to bot'
            })
          }
        } catch (error) {
          resolve({
            success: false,
            error: error instanceof Error ? error.message : 'Connection test failed'
          })
        }
      })
    })
  }
}
