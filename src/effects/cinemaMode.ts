import { engine, VirtualCamera, MainCamera, Transform, Entity, Schemas } from '@dcl/sdk/ecs'
import { Vector3, Quaternion } from '@dcl/sdk/math'

export const CinemaMode = engine.defineComponent('CinemaMode', {
  isActive: Schemas.Boolean,
  virtualCameraEntity: Schemas.Entity
})

let cinemaModeEntity: Entity | null = null
let virtualCameraEntity: Entity | null = null

const cameraPositions = [
  { pos: Vector3.create(204, 40, 198), rot: Quaternion.fromEulerDegrees(0, 45, 0), name: "Center View" },
  { pos: Vector3.create(204, 40, 198), rot: Quaternion.fromEulerDegrees(0, 60, 0), name: "Left View" },
  { pos: Vector3.create(210, 40, 200), rot: Quaternion.fromEulerDegrees(0, 30, 0), name: "Right View" },
  { pos: Vector3.create(204, 40, 193), rot: Quaternion.fromEulerDegrees(-10, 45, 0), name: "High View" }
]
let currentCameraIndex = 0

export function cinemaModeSetup() {
  cinemaModeEntity = engine.addEntity()
  CinemaMode.create(cinemaModeEntity, {
    isActive: false,
    virtualCameraEntity: engine.RootEntity
  })

  virtualCameraEntity = engine.addEntity()
  
  const initialCamera = cameraPositions[0]
  Transform.create(virtualCameraEntity, {
    position: initialCamera.pos,
    rotation: initialCamera.rot
  })

  const screenEntity = engine.getEntityOrNullByName("Screen")
  
  if (screenEntity) {
    VirtualCamera.create(virtualCameraEntity, {
      lookAtEntity: screenEntity,
      defaultTransition: {
        transitionMode: VirtualCamera.Transition.Time(2)
      }
    })
    CinemaMode.getMutable(cinemaModeEntity).virtualCameraEntity = virtualCameraEntity
  }
}

export function toggleCinemaMode(): boolean {
  if (!cinemaModeEntity || !virtualCameraEntity) return false

  const cinemaMode = CinemaMode.getMutable(cinemaModeEntity)
  const mainCamera = MainCamera.getMutable(engine.CameraEntity)

  if (cinemaMode.isActive) {
    mainCamera.virtualCameraEntity = undefined
    cinemaMode.isActive = false
    return false
  } else {
    mainCamera.virtualCameraEntity = virtualCameraEntity
    cinemaMode.isActive = true
    return true
  }
}

export function isCinemaModeActive(): boolean {
  if (!cinemaModeEntity) return false
  return CinemaMode.get(cinemaModeEntity).isActive
}

export function cycleCameraPosition(): string {
  if (!virtualCameraEntity) return "No camera available"
  
  currentCameraIndex = (currentCameraIndex + 1) % cameraPositions.length
  const newCamera = cameraPositions[currentCameraIndex]
  
  const transform = Transform.getMutable(virtualCameraEntity)
  transform.position = newCamera.pos
  transform.rotation = newCamera.rot
  
  return newCamera.name
}

export function getCurrentCameraPositionName(): string {
  return cameraPositions[currentCameraIndex].name
}

