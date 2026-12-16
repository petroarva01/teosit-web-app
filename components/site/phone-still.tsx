import Image from "next/image"

import amplitudeScreen from "@/assets/phone/amplitude.webp"

/** The hero phone drawn in CSS: shown until (or instead of) the 3D one. */
function PhoneStill({ alt }: { alt: string }) {
  return (
    <div className="relative aspect-[2/4.24] h-[81%] transform-[perspective(1400px)_rotateY(-18deg)_rotateZ(-4deg)] overflow-hidden rounded-[15%/7.2%] border-[6px] border-[#050409] bg-[#050409] shadow-[0_0_0_2px_#6f62a3,0_40px_80px_-30px_rgb(109_63_224/0.8)]">
      <Image
        src={amplitudeScreen}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 320px, 215px"
        loading="eager"
        fetchPriority="high"
        className="rounded-[13%/6%] object-cover"
      />
    </div>
  )
}

export { PhoneStill }
