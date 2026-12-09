"use client"

import { useSettingsStore } from "../store/settingsStore"
import { playSfx } from "../audio/sound"

function Slider({ label, value, onChange, onRelease }: {
    label: string, value: number, onChange: (v: number) => void, onRelease?: () => void,
}) {
    return (
        <label className="flex items-center gap-3 font-bold">
            <span className="w-14">{label}</span>
            <input
                type="range" min={0} max={1} step={0.05} value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                onPointerUp={onRelease}
                onKeyUp={onRelease}
                className="h-2 flex-1 cursor-pointer accent-sun"
            />
            <span className="w-10 text-right text-sm text-muted tabular-nums">{Math.round(value * 100)}%</span>
        </label>
    )
}

/** Music and sound-effect volume, saved with the other settings. */
export default function VolumeSliders() {
    const music = useSettingsStore((s) => s.musicVolume)
    const sfx = useSettingsStore((s) => s.sfxVolume)
    const { setMusicVolume, setSfxVolume } = useSettingsStore.getState()

    return (
        <div className="flex flex-col gap-2 rounded-2xl bg-white px-4 py-3 shadow-[0_4px_0_var(--color-edge-soft)] short:col-span-2">
            <Slider label="Music" value={music} onChange={setMusicVolume} />
            {/* Plays a sample on release so you can hear the new level */}
            <Slider label="Sound" value={sfx} onChange={setSfxVolume} onRelease={() => playSfx("pickup")} />
        </div>
    )
}