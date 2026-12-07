"use client"
import { SkinId, SKINS, useSettingsStore } from "@/game/store/settingsStore"
import Link from "next/link"
import { useEffect } from "react"

export default function CharacterSelect(){
    const skin = useSettingsStore((s) => s.skin)
    const setSkin = useSettingsStore((s) => s.setSkin)
    // useEffect(() => {
    //     console.log("Skin changed!", skin)
    // }, [skin])
    return (
        <div>
            <h1>Select Your Character</h1>
                {Object.entries(SKINS).map(([id, s]) => (
                    <li key={id}>
                        <label>
                            <input
                                type="radio"
                                name="skin"
                                value={id}
                                checked={skin === id}
                                onChange={() => setSkin(id as SkinId)}
                                />
                            {s.name}
                    </label>
                    </li>
                ))}
            <Link href="/play/level-1">Play</Link>
        </div>
    )
}