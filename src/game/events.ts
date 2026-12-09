import { Vec3 } from "./config/tuning"

type GameEvents = {
    launch: {velocity: number},
    explosion: {position: Vec3, radius: number},
    jump: {},
    land: {speed: number},
    fuse: {position: Vec3}
}

type Handler<K extends keyof GameEvents> = (event: GameEvents[K]) => void

const handlers = new Map<keyof GameEvents, Set<(event: never) => void>>()

export const events = {
    on<K extends keyof GameEvents>(type: K, handler: Handler<K>) {
        let set = handlers.get(type)
        if (!set) handlers.set(type, (set = new Set()))
        set.add(handler)
        return () => {set.delete(handler)}
    },
    emit<K extends keyof GameEvents>(type: K, event: GameEvents[K]) {
        handlers.get(type)?.forEach((handler) => (handler as Handler<K>)(event))
    },
}