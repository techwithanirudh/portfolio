interface Column {
  bottom: number
  items: number[]
}

/** Trying every column for this many items is a few thousand layouts, about 1ms */
const TAIL = 7

const add = (columns: Column[], at: number, item: number, height: number) =>
  columns.map((column, index) =>
    index === at
      ? { bottom: column.bottom + height, items: [...column.items, item] }
      : column
  )

const endOf = (columns: Column[]) =>
  Math.max(...columns.map(({ bottom }) => bottom))

/** How much each gap in the column has to grow for it to end where the others do */
const slackOf = ({ bottom, items }: Column, end: number) =>
  (end - bottom) / Math.max(items.length - 1, 1)

const unevenness = (columns: Column[]) => {
  const end = endOf(columns)
  return Math.max(...columns.map((column) => slackOf(column, end)))
}

/** Every way of handing out the remaining items, keeping the most even one */
const fillEvenly = (
  columns: Column[],
  heights: number[],
  item: number
): Column[] => {
  const height = heights[item]
  if (height === undefined) {
    return columns
  }
  return columns
    .map((_, at) =>
      fillEvenly(add(columns, at, item, height), heights, item + 1)
    )
    .reduce((best, next) => (unevenness(next) < unevenness(best) ? next : best))
}

/**
 * Deals items of different heights into columns that end close together. Each
 * goes to the shortest column, and the last few go wherever leaves the least
 * space at the bottom. `slack` is what to add to a column's gaps to close it
 */
export const packColumns = (heights: number[], count: number) => {
  const tail = Math.max(heights.length - TAIL, 0)
  let columns: Column[] = Array.from({ length: count }, () => ({
    bottom: 0,
    items: [],
  }))
  for (const [item, height] of heights.slice(0, tail).entries()) {
    const bottoms = columns.map(({ bottom }) => bottom)
    const shortest = bottoms.indexOf(Math.min(...bottoms))
    columns = add(columns, shortest, item, height)
  }
  const packed = fillEvenly(columns, heights, tail)
  const end = endOf(packed)
  return packed.map((column) => ({
    items: column.items,
    slack: slackOf(column, end),
  }))
}
