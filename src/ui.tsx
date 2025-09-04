
import { UiEntity, Input, Button, ReactEcs, ReactEcsRenderer } from '@dcl/sdk/react-ecs'
import { Color4 } from '@dcl/sdk/math'
import { toggleCinemaMode, isCinemaModeActive, cycleCameraPosition, getCurrentCameraPositionName } from './effects/cinemaMode'
import { getPlayer } from '@dcl/sdk/src/players'
import * as utils from '@dcl-sdk/utils'

let currentMessage: string = ''
let isSending: boolean = false
let statusMessage: string = ''
let isUIVisible: boolean = false
let isCinemaMode: boolean = false
let currentCameraPosition: string = "CxView"

function toggleUI() {
  isUIVisible = !isUIVisible
  if (!isUIVisible) {
    statusMessage = ''
  }
}

function toggleCinema() {
  toggleCinemaMode()
  isCinemaMode = isCinemaModeActive()
  ReactEcsRenderer.setUiRenderer(uiMenu)
}

function cycleCamera() {
  if (isCinemaMode) {
    currentCameraPosition = cycleCameraPosition()
    ReactEcsRenderer.setUiRenderer(uiMenu)
  }
}


function handleSendMessage() {
  if (currentMessage.trim() && !isSending) {
    isSending = true
    statusMessage = 'Sending...'
    
    const player = getPlayer()
    const playerName = String(player?.name || 'Anonymous')
    const messageWithName = `&lt;${playerName}&gt;: ${currentMessage.trim()}`
    
    import('./telegram').then(({ TelegramService }) => {
      import('./config').then(({ TELEGRAM_CONFIG }) => {
        const telegramService = new TelegramService(TELEGRAM_CONFIG)
        
        telegramService.sendMessage(messageWithName).then((result) => {
          isSending = false
          statusMessage = result.success 
            ? result.message || 'Message sent successfully!'
            : result.error || 'Failed to send message'
          currentMessage = ''
        }).catch((error) => {
          isSending = false
          statusMessage = 'Error: ' + (error instanceof Error ? error.message : 'Unknown error')
        })
      })
    })
  }
}

function initializeUIState() {
  utils.timers.setTimeout(() => {
    isCinemaMode = isCinemaModeActive()
    currentCameraPosition = getCurrentCameraPositionName()
  }, 100)
}

initializeUIState()

export const uiMenu = () => (
  <UiEntity
    uiTransform={{
      width: '100%',
      height: '100%',
      positionType: 'absolute',
      position: { left: 0, top: 0 },
    }}
  >
    <UiEntity
      uiTransform={{
        width: 420,
        height: 60,
        positionType: 'absolute',
        position: { left: '50%', bottom: '50px' },
        margin: { left: -210 },
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <UiEntity uiTransform={{ width: 130, height: 60 }}>
        <Button
          value={isUIVisible ? 'Close Question Box' : 'Open Question Box'}
          fontSize={16}
          color={Color4.White()}
          variant="primary"
          uiTransform={{ width: '100%', height: '100%' }}
          onMouseDown={toggleUI}
        />
      </UiEntity>

      <UiEntity uiTransform={{ width: 130, height: 60 }}>
        <Button
          value={isCinemaMode ? 'Exit Cinema Mode' : 'Enter Cinema Mode'}
          fontSize={16}
          color={Color4.White()}
          variant="secondary"
          uiTransform={{ width: '100%', height: '100%' }}
          onMouseDown={toggleCinema}
        />
      </UiEntity>

      {isCinemaMode && (
        <UiEntity uiTransform={{ width: 130, height: 60 }}>
          <Button
            value={`View: ${currentCameraPosition}`}
            fontSize={14}
            color={Color4.White()}
            variant="primary"
            uiTransform={{ width: '100%', height: '100%' }}
            onMouseDown={cycleCamera}
          />
        </UiEntity>
      )}
    </UiEntity>

    {isUIVisible && (
      <UiEntity
        uiTransform={{
          width: 400,
          height: 350,
          positionType: 'absolute',
          position: { left: '50%', top: '30%' },
          margin: { left: -200 },
          flexDirection: 'column',
          justifyContent: 'flex-start',
          alignItems: 'center',
        }}
        uiBackground={{ color: Color4.create(0.1, 0.1, 0.1, 0.9) }}
      >
        <UiEntity
          uiTransform={{ width: '100%', height: 50, margin: { top: 20 } }}
          uiText={{
            value: 'Telegram Messenger',
            fontSize: 24,
            color: Color4.Black(),
            textAlign: 'middle-center'
          }}
        />

        <UiEntity uiTransform={{ width: '90%', height: 80, margin: { top: 20 } }}>
          <Input
            value={currentMessage}
            onChange={(value) => (currentMessage = value)}
            onSubmit={(value) => {
              currentMessage = value
              handleSendMessage()
            }}
            fontSize={16}
            placeholder={'Type your message here...'}
            placeholderColor={Color4.create(0.3, 0.3, 0.3, 1)}
            color={Color4.Black()}
            uiTransform={{ width: '100%', height: '50px' }}
            uiBackground={{ color: Color4.create(0.2, 0.2, 0.2, 1) }}
          />
        </UiEntity>

        <UiEntity uiTransform={{ width: 120, height: 50, margin: { top: 20 } }}>
          <Button
            value={isSending ? 'Sending...' : 'Send'}
            fontSize={16}
            color={Color4.Black()}
            variant="primary"
            uiTransform={{ width: '100%', height: '100%' }}
            onMouseDown={handleSendMessage}
          />
        </UiEntity>

        {statusMessage && (
          <UiEntity
            uiTransform={{ width: '90%', height: 60, margin: { top: 20 } }}
            uiText={{
              value: statusMessage,
              fontSize: 14,
              color: statusMessage.includes('successfully') ? Color4.Green() : Color4.Red(),
              textAlign: 'middle-center'
            }}
          />
        )}

        <UiEntity
          uiTransform={{ width: '90%', height: 40, margin: { top: 20 } }}
          uiText={{
            value: 'Press Enter to send or click Send button',
            fontSize: 12,
            color: Color4.Black(),
            textAlign: 'middle-center'
          }}
        />
      </UiEntity>
    )}
  </UiEntity>
)