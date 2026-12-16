import bukirajLaptop from "@/assets/laptop/bukiraj.webp"
import checkSolarLaptop from "@/assets/laptop/check-solar.webp"
import amplitudeExpense from "@/assets/phone/amplitude-expense.webp"
import amplitudeIncome from "@/assets/phone/amplitude-income.webp"
import amplitude from "@/assets/phone/amplitude.webp"
import bukirajPhone from "@/assets/phone/bukiraj.webp"
import hortiumCalendar from "@/assets/phone/hortium-calendar.webp"
import hortiumGarden from "@/assets/phone/hortium-garden.webp"
import hortium from "@/assets/phone/hortium.webp"
import kellionCalendar from "@/assets/phone/kellion-calendar.webp"
import kellionPrayer from "@/assets/phone/kellion-prayer.webp"
import kellion from "@/assets/phone/kellion.webp"
import myrvSpot from "@/assets/phone/myrv-spot.webp"
import myrvVehicle from "@/assets/phone/myrv-vehicle.webp"
import myrv from "@/assets/phone/myrv.webp"

import { createBoard } from "./objects/board"
import { createHero, createPhones } from "./objects/hero"
import { createLaptop, createLaptopAndPhone } from "./objects/laptop"
import { createLogo, createTeam } from "./objects/logo"
import { createLayers } from "./objects/phone-layers"
import { getStage, type SceneObject } from "./stage"

type Load = ReturnType<typeof getStage>["texture"]

const phones =
  (...screens: { src: string }[]) =>
  (load: Load) =>
    createPhones(
      load,
      screens.map((s) => s.src)
    )
const laptop = (screen: { src: string }) => (load: Load) =>
  createLaptop(load, screen.src)

const objects = {
  hero: (load: Load) =>
    createHero(
      load,
      [amplitude, myrv, hortium, kellion].map((s) => s.src)
    ),
  layers: (load: Load) => createLayers(load, amplitude.src),

  // Services
  phones: phones(amplitude, myrv),
  laptop: (load: Load) => createLaptop(load, bukirajLaptop.src, true),
  board: () => createBoard(),
  team: () => createTeam(),
  logo: () => createLogo(),

  // Projects: cards on Home and Work
  amplitude: phones(amplitude, amplitudeIncome),
  "check-solar": laptop(checkSolarLaptop),
  bukiraj: laptop(bukirajLaptop),
  myrv: phones(myrv, myrvVehicle),
  kellion: phones(kellion, kellionCalendar),
  hortium: phones(hortium, hortiumCalendar),

  // Projects: wide picture at the top of a case study
  "amplitude-wide": phones(amplitude, amplitudeIncome, amplitudeExpense),
  "bukiraj-wide": (load: Load) =>
    createLaptopAndPhone(load, bukirajLaptop.src, bukirajPhone.src),
  "myrv-wide": phones(myrv, myrvVehicle, myrvSpot),
  "kellion-wide": phones(kellion, kellionCalendar, kellionPrayer),
  "hortium-wide": phones(hortium, hortiumCalendar, hortiumGarden),
} satisfies Record<string, (load: Load) => SceneObject>

export type ObjectName = keyof typeof objects

/** Puts an object on a canvas; returns a function that removes it. */
export function mount(
  name: ObjectName,
  view: Omit<Parameters<ReturnType<typeof getStage>["add"]>[0], "object">
) {
  const stage = getStage()
  return stage.add({
    ...view,
    object: objects[name]((src) => stage.texture(src)),
  })
}
