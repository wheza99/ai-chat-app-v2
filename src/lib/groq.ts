import OpenAI from 'openai'
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions'

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY || 'placeholder-for-build',
  baseURL: 'https://api.groq.com/openai/v1',
})

export const MODEL = 'llama-3.3-70b-versatile'

// Tool definitions for the AI
export const tools = [
  {
    type: 'function' as const,
    function: {
      name: 'generate_image',
      description: 'Generate an image from a text prompt using AI. Use this when the user wants to create, draw, or generate an image.',
      parameters: {
        type: 'object',
        properties: {
          prompt: {
            type: 'string',
            description: 'A detailed description of the image to generate',
          },
        },
        required: ['prompt'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'scrape_instagram_popular',
      description: 'Scrape popular Instagram posts based on a search query. Use this to find trending content, hashtags, or posts.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'Search query or hashtag to find Instagram posts',
          },
          limit: {
            type: 'number',
            description: 'Maximum number of posts to return (default: 10, max: 50)',
          },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'replicate_instagram_image',
      description: 'Generate an image inspired by an Instagram post. Use this when the user wants to create an image based on or inspired by Instagram content.',
      parameters: {
        type: 'object',
        properties: {
          post_caption: {
            type: 'string',
            description: 'The caption or description from an Instagram post to use as inspiration',
          },
          style: {
            type: 'string',
            description: 'Optional style modifier (e.g., "artistic", "realistic", "cartoon", "vintage")',
          },
        },
        required: ['post_caption'],
      },
    },
  },
]

export type ToolCall = {
  id: string
  type: 'function'
  function: {
    name: string
    arguments: string
  }
}

export type Message = {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: string
  tool_calls?: ToolCall[]
  tool_call_id?: string
  name?: string
}

export async function chat(messages: Message[]) {
  // Convert messages to proper OpenAI format
  const formattedMessages: ChatCompletionMessageParam[] = messages.map(m => {
    if (m.role === 'system') {
      return { role: 'system', content: m.content }
    }
    if (m.role === 'user') {
      return { role: 'user', content: m.content }
    }
    if (m.role === 'assistant') {
      return {
        role: 'assistant',
        content: m.content,
        ...(m.tool_calls && { tool_calls: m.tool_calls }),
      }
    }
    if (m.role === 'tool') {
      return {
        role: 'tool',
        content: m.content,
        tool_call_id: m.tool_call_id!,
      }
    }
    return { role: 'user', content: m.content }
  })

  const response = await groq.chat.completions.create({
    model: MODEL,
    messages: formattedMessages,
    tools,
    tool_choice: 'auto',
    temperature: 0.7,
    max_tokens: 4096,
  })

  return response.choices[0].message
}

export async function streamChat(messages: Message[]) {
  // Convert messages to proper OpenAI format
  const formattedMessages: ChatCompletionMessageParam[] = messages.map(m => {
    if (m.role === 'system') {
      return { role: 'system', content: m.content }
    }
    if (m.role === 'user') {
      return { role: 'user', content: m.content }
    }
    if (m.role === 'assistant') {
      return {
        role: 'assistant',
        content: m.content,
        ...(m.tool_calls && { tool_calls: m.tool_calls }),
      }
    }
    if (m.role === 'tool') {
      return {
        role: 'tool',
        content: m.content,
        tool_call_id: m.tool_call_id!,
      }
    }
    return { role: 'user', content: m.content }
  })

  const stream = await groq.chat.completions.create({
    model: MODEL,
    messages: formattedMessages,
    tools,
    tool_choice: 'auto',
    temperature: 0.7,
    max_tokens: 4096,
    stream: true,
  })

  return stream
}

export default groq
