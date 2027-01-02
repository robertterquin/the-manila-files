export type Camera = 'street' | 'counter' | 'garage'
export type Frame = { camera: Camera; index: 0 | 1 | 2 | 3; raw: number; caption: string }
type Moment = { minute: number; title: string; frames: Frame[]; note: string }
export const streetReview: Moment[] = [
  {
    minute: 4,
    title: 'Meal served',
    frames: [
      { camera: 'counter', index: 0, raw: 4, caption: 'Nestor at the counter accepting a bowl.' },
    ],
    note: 'The till records order 013764. Tess recalls his request for extra broth.',
  },
  {
    minute: 8,
    title: 'Departure',
    frames: [
      {
        camera: 'street',
        index: 0,
        raw: 8,
        caption: 'A jeepney leaves the terminal with a younger driver.',
      },
      {
        camera: 'counter',
        index: 1,
        raw: 8,
        caption: 'Nestor is still eating at the pares stall.',
      },
    ],
    note: 'The shared clock and the dispatch record establish simultaneous events. The case analyst identifies the driver as Migs and the plate as TVN 642.',
  },
  {
    minute: 16,
    title: 'Leaving stall',
    frames: [
      {
        camera: 'counter',
        index: 2,
        raw: 16,
        caption: 'Nestor leaves holding a receipt and papers.',
      },
    ],
    note: 'Nestor leaves the stall with the receipt and repair documents.',
  },
  {
    minute: 19,
    title: 'Jeep returns',
    frames: [
      {
        camera: 'street',
        index: 1,
        raw: 19,
        caption: 'The jeep is parked. Nestor stands beside it; the younger man walks away.',
      },
      { camera: 'counter', index: 3, raw: 19, caption: 'The counter is empty and Tess cleans it.' },
    ],
    note: 'The case analyst records the key handover through Rudy, Migs’s departure and Nestor putting his receipt beneath his purse.',
  },
]

export const garageReview: Moment[] = [
  {
    minute: 20,
    title: 'Pushcart',
    frames: [
      {
        camera: 'street',
        index: 2,
        raw: 20,
        caption: 'A vendor pushes a cart in the terminal passage.',
      },
      {
        camera: 'garage',
        index: 0,
        raw: 24,
        caption: 'A vendor crosses the garage entrance with a pushcart.',
      },
    ],
    note: 'The analyst identifies these as the first shared event. Compare the displayed clocks.',
  },
  {
    minute: 21,
    title: 'Passage',
    frames: [
      {
        camera: 'garage',
        index: 1,
        raw: 25,
        caption: 'A woman in a striped blouse near the garage entrance.',
      },
    ],
    note: 'The case analyst identifies Cora at the passage. No selected street still is available here; the identity finding relies on the analyst’s review.',
  },
  {
    minute: 22,
    title: 'Papers',
    frames: [
      {
        camera: 'garage',
        index: 2,
        raw: 26,
        caption: 'A woman in a striped blouse walking toward the passage holding papers.',
      },
    ],
    note: 'The analyst records a confrontation and removal of papers, and reports continuous overlap between the cameras. The medical report rules against a simple fall. The reconstruction does not show the confrontation.',
  },
  {
    minute: 23,
    title: 'Bicycle',
    frames: [
      { camera: 'street', index: 3, raw: 23, caption: 'A bicycle passes the dispatch booth.' },
      { camera: 'garage', index: 3, raw: 27, caption: 'A cyclist crosses the garage entrance.' },
    ],
    note: 'The analyst identifies the second shared event. Both shared events must align. Tess calls for help at 12:24.',
  },
]

export const cameraPhotos: Record<Camera, string> = {
  street: './art/streetcam.webp',
  counter: './art/countercam.webp',
  garage: './art/garagecam.webp',
}
export function clock(minute: number) {
  const dayMinute = ((minute % 1440) + 1440) % 1440
  const hour = Math.floor(dayMinute / 60)
  return (
    String(hour % 12 || 12).padStart(2, '0') +
    ':' +
    String(dayMinute % 60).padStart(2, '0') +
    (hour < 12 ? ' AM' : ' PM')
  )
}
export function aligned(offset: number) {
  return garageReview
    .filter((m) => m.frames.length === 2)
    .every((m) => {
      const street = m.frames.find((f) => f.camera === 'street')!
      const garage = m.frames.find((f) => f.camera === 'garage')!
      return garage.raw + offset === street.raw
    })
}
export function clockSyncHint(diff: number, syncedLabel = 'Both event clocks agree.') {
  if (diff === 0) return syncedLabel
  const mins = Math.abs(diff)
  const dir = diff > 0 ? 'fast — tap −' : 'slow — tap +'
  return `${mins} min ${dir} ${mins === 1 ? 'once' : mins + ' times'} to match.`
}
