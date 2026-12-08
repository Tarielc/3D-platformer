import type { Metadata } from "next"
import CharacterSelect from "@/ui/CharacterSelect"

export const metadata: Metadata = { title: "Choose your hero · 3D Platformer" }

export default function SelectPage() {
    return <CharacterSelect />
}
