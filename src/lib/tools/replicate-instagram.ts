import { generateImage } from './image-generation'

export async function replicateInstagramImage(
  postCaption: string,
  style?: string
): Promise<string> {
  // Build a prompt from the Instagram caption
  let prompt = postCaption

  if (style) {
    prompt = `${style} style: ${prompt}`
  }

  // Add some creative enhancement
  prompt = `Create a visually stunning image inspired by this concept: ${prompt}. Make it artistic and eye-catching.`

  return generateImage(prompt)
}
