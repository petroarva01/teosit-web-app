import Image, { type StaticImageData } from "next/image"

import amplitudeStill from "@/assets/3d/amplitude.webp"
import amplitudeWideStill from "@/assets/3d/amplitude-wide.webp"
import boardStill from "@/assets/3d/board.webp"
import bukirajStill from "@/assets/3d/bukiraj.webp"
import bukirajWideStill from "@/assets/3d/bukiraj-wide.webp"
import checkSolarStill from "@/assets/3d/check-solar.webp"
import hortiumStill from "@/assets/3d/hortium.webp"
import hortiumWideStill from "@/assets/3d/hortium-wide.webp"
import kellionStill from "@/assets/3d/kellion.webp"
import kellionWideStill from "@/assets/3d/kellion-wide.webp"
import laptopStill from "@/assets/3d/laptop.webp"
import layersStill from "@/assets/3d/layers.webp"
import logoStill from "@/assets/3d/logo.webp"
import myrvStill from "@/assets/3d/myrv.webp"
import myrvWideStill from "@/assets/3d/myrv-wide.webp"
import phonesStill from "@/assets/3d/phones.webp"
import teamStill from "@/assets/3d/team.webp"
import { cn } from "@/lib/utils"

const stills = {
  board: boardStill,
  laptop: laptopStill,
  layers: layersStill,
  logo: logoStill,
  phones: phonesStill,
  team: teamStill,
  amplitude: amplitudeStill,
  "check-solar": checkSolarStill,
  bukiraj: bukirajStill,
  myrv: myrvStill,
  kellion: kellionStill,
  hortium: hortiumStill,
  "amplitude-wide": amplitudeWideStill,
  "bukiraj-wide": bukirajWideStill,
  "myrv-wide": myrvWideStill,
  "kellion-wide": kellionWideStill,
  "hortium-wide": hortiumWideStill,
} satisfies Record<string, StaticImageData>

/**
 * Picture of a 3D object, rendered from the same model: what small screens,
 * reduced motion and browsers without WebGL show.
 */
function ObjectStill({
  name,
  alt = "",
  sizes = "(min-width: 1024px) 560px, 100vw",
  priority = false,
  className,
}: {
  name: keyof typeof stills
  /** Leave empty when the picture only decorates */
  alt?: string
  sizes?: string
  /** The page's LCP image: load right away, ahead of scripts */
  priority?: boolean
  className?: string
}) {
  return (
    <Image
      src={stills[name]}
      alt={alt}
      fill
      sizes={sizes}
      loading={priority ? "eager" : undefined}
      fetchPriority={priority ? "high" : undefined}
      className={cn("object-contain p-6 lg:p-12", className)}
    />
  )
}

export { ObjectStill }
