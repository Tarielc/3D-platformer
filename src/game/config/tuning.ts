export const TUNING = {
    timestep: 1/60,
    gravity: -30,
    moveSpeed: 6,
    groundAccel: 20,
    airAccel: 6,
    jumpVelocity: 12,
    jumpCut: 0.5,
    coyoteTime: 0.1,
    jumpBuffer: 0.12,
    turnSpeed: 12,
    killY: -12,
} as const

export const PLAYER = {
    radius: 0.4,
    halfHeight: 0.7,
    skin: 0.01,
    maxSlope: 50,
    stepHeight: 0.35,
    snapDistance: 0.3,
}

export const CAMERA = {
    offset: [0, 5, 9],
    lookHeight: 1.2,
    follow: 6,
}

export const BOMB = {
    fuseTime: 1,
    blastRadius: 2.5,
    triggerRadius: 0.9,
    rearmTime: 3,
}

export const SPRING = {
    launchVelocity: 18,
}

export type Vec3 = [number, number, number]
export type Quat = [number, number, number, number]