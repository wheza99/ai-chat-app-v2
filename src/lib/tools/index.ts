import { generateImage } from './image-generation'
import { scrapeInstagramPopular } from './instagram-scraper'
import { replicateInstagramImage } from './replicate-instagram'

export type ToolResult = {
  success: boolean
  data?: unknown
  error?: string
}

export async function executeTool(
  name: string,
  args: Record<string, unknown>
): Promise<ToolResult> {
  try {
    switch (name) {
      case 'generate_image': {
        const { prompt } = args as { prompt: string }
        const imageUrl = await generateImage(prompt)
        return {
          success: true,
          data: { imageUrl, prompt },
        }
      }

      case 'scrape_instagram_popular': {
        const { query, limit = 10 } = args as { query: string; limit?: number }
        const posts = await scrapeInstagramPopular(query, limit)
        return {
          success: true,
          data: { posts, query, count: posts.length },
        }
      }

      case 'replicate_instagram_image': {
        const { post_caption, style } = args as { post_caption: string; style?: string }
        const imageUrl = await replicateInstagramImage(post_caption, style)
        return {
          success: true,
          data: { imageUrl, post_caption, style },
        }
      }

      default:
        return {
          success: false,
          error: `Unknown tool: ${name}`,
        }
    }
  } catch (error) {
    console.error(`Error executing tool ${name}:`, error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export { generateImage, scrapeInstagramPopular, replicateInstagramImage }
