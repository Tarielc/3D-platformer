import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/**
 * False during the server render and hydration, true afterwards.
 * Persisted stores (localStorage) differ from the server's defaults, so read
 * them only once this is true to avoid a hydration mismatch.
 */
export function useHydrated() {
    return useSyncExternalStore(subscribe, () => true, () => false)
}
