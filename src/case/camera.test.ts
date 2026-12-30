import { expect, test } from 'vitest'
import { aligned, clock, garageReview, streetReview } from './camera'

test('both shared camera events must agree and only the four-minute correction is valid', () => {
  expect(
    garageReview.filter((moment) => moment.frames.length === 2).map((moment) => moment.title),
  ).toEqual(['Pushcart', 'Bicycle'])
  expect(Array.from({ length: 17 }, (_, i) => i - 8).filter(aligned)).toEqual([-4])
  expect(
    streetReview.find((moment) => moment.minute === 8)?.frames.map((frame) => frame.raw),
  ).toEqual([8, 8])
})
test('clock formatting handles midnight and minute corrections', () => {
  expect(clock(24)).toBe('12:24 AM')
  expect(clock(20)).toBe('12:20 AM')
  expect(clock(0)).toBe('12:00 AM')
  expect(clock(-1)).toBe('11:59 PM')
  expect(clock(721)).toBe('12:01 PM')
})
