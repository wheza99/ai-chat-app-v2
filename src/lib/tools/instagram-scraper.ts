import { ApifyClient } from 'apify-client'

const apifyClient = new ApifyClient({
  token: process.env.APIFY_API_TOKEN,
})

export interface InstagramPost {
  id: string
  caption?: string
  url: string
  imageUrl?: string
  likesCount?: number
  commentsCount?: number
  timestamp?: string
  ownerUsername?: string
}

export async function scrapeInstagramPopular(
  query: string,
  limit: number = 10
): Promise<InstagramPost[]> {
  try {
    const run = await apifyClient.actor('apify/instagram-scraper').call({
      hashtags: [query.replace('#', '')],
      resultsLimit: Math.min(limit, 50),
      searchType: 'hashtag',
    })

    const { items } = await apifyClient.dataset(run.defaultDatasetId).listItems()

    return items.slice(0, limit).map((item: Record<string, unknown>) => ({
      id: String(item.id || ''),
      caption: String(item.caption || ''),
      url: String(item.url || ''),
      imageUrl: item.displayUrl ? String(item.displayUrl) : undefined,
      likesCount: item.likesCount ? Number(item.likesCount) : 0,
      commentsCount: item.commentsCount ? Number(item.commentsCount) : 0,
      timestamp: item.timestamp ? String(item.timestamp) : undefined,
      ownerUsername: item.ownerUsername ? String(item.ownerUsername) : undefined,
    }))
  } catch (error) {
    console.error('Error scraping Instagram:', error)
    throw error
  }
}

export default apifyClient
