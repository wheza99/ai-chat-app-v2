import Replicate from 'replicate'

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
})

export async function generateImage(prompt: string): Promise<string> {
  try {
    const output = await replicate.run(
      'prunaai/p-image',
      {
        input: { prompt },
      }
    )

    // Output is typically an array of URLs
    if (Array.isArray(output) && output.length > 0) {
      return output[0] as string
    }

    throw new Error('No image generated')
  } catch (error) {
    console.error('Error generating image:', error)
    throw error
  }
}

export default replicate
