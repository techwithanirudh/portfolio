interface Page {
  data: { title: string }
  url: string
}

export interface Adjacent {
  title: string
  url: string
}

/** The links before and after this page in a sorted list, wrapping at the ends */
export const getAdjacent = (sortedPages: Page[], page: Page) => {
  const index = sortedPages.findIndex((entry) => entry.url === page.url)
  const at = (offset: number): Adjacent | undefined => {
    const entry =
      sortedPages[(index + offset + sortedPages.length) % sortedPages.length]
    return entry && entry.url !== page.url
      ? { title: entry.data.title, url: entry.url }
      : undefined
  }

  return { next: at(1), previous: at(-1) }
}
