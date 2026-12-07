import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="m-4">
      <h1 className="text-2xl mb-8">3D Platformer</h1>
      <Link
        href="/play/level-1"
        className="px-6 py-3 m-4 rounded-lg bg-neutral-800 text-white hover:bg-neutral-700 transition-colors"
      >Play</Link>
      <Link
        href="/select"
        className="px-6 py-3 m-4 rounded-lg bg-neutral-800 text-white hover:bg-neutral-700 transition-colors"
      >Select</Link>
    </div>
  );
}
