// Where things are in /images/uses/setup.png, in a 2576 x 1008 grid

const PHOTO = { height: 1008, width: 2576 }

export interface Box {
  height: number
  width: number
  x: number
  y: number
}

/** Places a box over the photo at any size */
export const boxStyle = ({ height, width, x, y }: Box) => ({
  height: `${(height / PHOTO.height) * 100}%`,
  left: `${(x / PHOTO.width) * 100}%`,
  top: `${(y / PHOTO.height) * 100}%`,
  width: `${(width / PHOTO.width) * 100}%`,
})

/** Corners of the lit screens, which stay bright when the lights go off */
export const SCREENS = [
  [792, 88, 1680, 70, 1681, 550, 816, 567],
  [321, 487, 755, 420, 791, 668, 337, 760],
  [1732, 538, 2044, 585, 2038, 800, 1717, 752],
].map((corners) =>
  corners
    .map((value, index) =>
      (value / (index % 2 ? PHOTO.height : PHOTO.width)).toFixed(4)
    )
    .join(' ')
)

export const KEYBOARD: Box = { height: 133, width: 484, x: 958, y: 785 }
export const LIGHTS: Box = { height: 150, width: 250, x: 2200, y: 0 }
/** The note open on the monitor */
export const NOTE: Box = { height: 150, width: 430, x: 1030, y: 225 }

/** `name` is the item's name in the hardware list */
export const GEAR: { box: Box; name: string }[] = [
  {
    box: { height: 548, width: 568, x: 310, y: 410 },
    name: 'MacBook Air 15"',
  },
  {
    box: { height: 525, width: 910, x: 785, y: 60 },
    name: 'Samsung M7 Smart Monitor',
  },
  { box: { height: 66, width: 72, x: 1192, y: 6 }, name: 'Logitech Brio 300' },
  { box: { height: 136, width: 176, x: 1428, y: 616 }, name: 'Mac mini' },
  {
    box: { height: 110, width: 102, x: 1638, y: 788 },
    name: 'Logitech Signature M650',
  },
  { box: { height: 308, width: 365, x: 1702, y: 518 }, name: 'iPad 10th Gen' },
  {
    box: { height: 300, width: 222, x: 1950, y: 248 },
    name: 'Marshall Major V',
  },
  {
    box: { height: 92, width: 160, x: 2076, y: 622 },
    name: 'Apple Watch Series 9',
  },
]

// Measured on a crop of the keyboard at 4px per grid unit
const CROP = { scale: 4, x: 950, y: 780 }
// cspell:ignore qwertyuiop asdfghjkl zxcvbnm
const ROWS = [
  {
    keys: '`1234567890-=',
    pitch: 110,
    shifted: '~!@#$%^&*()_+',
    x: 200,
    y: 124,
  },
  {
    keys: 'qwertyuiop[]',
    pitch: 111.3,
    shifted: 'QWERTYUIOP{}',
    x: 343,
    y: 192,
  },
  { keys: "asdfghjkl;'", pitch: 113.4, shifted: 'ASDFGHJKL:"', x: 357, y: 262 },
  { keys: 'zxcvbnm,./', pitch: 115, shifted: 'ZXCVBNM<>?', x: 400, y: 333 },
]

const keyBox = (centerX: number, centerY: number, width: number): Box => ({
  height: 58 / CROP.scale,
  width: width / CROP.scale,
  x: CROP.x + (centerX - width / 2) / CROP.scale,
  y: CROP.y + (centerY - 29) / CROP.scale,
})

const WIDE_KEYS: Record<string, Box> = {
  ' ': keyBox(870, 400, 710),
  Backspace: keyBox(1675, 112, 200),
  Enter: keyBox(1672, 250, 225),
}

/** The key on the photo that types a character */
export const findKey = (character: string): Box | undefined => {
  for (const { keys, pitch, shifted, x, y } of ROWS) {
    const index = Math.max(keys.indexOf(character), shifted.indexOf(character))
    if (index >= 0) {
      return keyBox(x + index * pitch, y, 96)
    }
  }
  return WIDE_KEYS[character]
}
