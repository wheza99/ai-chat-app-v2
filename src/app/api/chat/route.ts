import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { chat } from '@/lib/groq'
import { executeTool } from '@/lib/tools'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Message = any

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const user = await supabase.auth.getUser()

    if (!user.data.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { chatId, message } = body as { chatId?: string; message: string }

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    let currentChatId = chatId

    // Create a new chat if none exists
    if (!currentChatId) {
      const { data: newChat, error: chatError } = await supabase
        .from('chats')
        .insert({
          title: message.slice(0, 50) + (message.length > 50 ? '...' : ''),
          user_id: user.data.user.id,
        })
        .select()
        .single()

      if (chatError || !newChat) {
        return NextResponse.json({ error: 'Failed to create chat' }, { status: 500 })
      }

      currentChatId = newChat.id
    }

    // Save user message
    await supabase.from('messages').insert({
      chat_id: currentChatId,
      role: 'user',
      content: message,
    })

    // Get chat history
    const { data: history } = await supabase
      .from('messages')
      .select('*')
      .eq('chat_id', currentChatId)
      .order('created_at', { ascending: true })

    // Build messages for AI
    const systemMessage: Message = {
      role: 'system',
      content: `You are a helpful AI assistant with access to tools for:
1. Generating images from text prompts
2. Searching Instagram for popular content
3. Creating images inspired by Instagram posts

When a user asks you to generate an image, use the generate_image tool.
When a user wants to find Instagram content, use the scrape_instagram_popular tool.
When a user wants to create an image based on Instagram style, use replicate_instagram_image.

Always be helpful and creative. When using tools, explain what you're doing.`,
    }

    const messages: Message[] = [
      systemMessage,
      ...(history || []).map((m: Message) => ({
        role: m.role,
        content: m.content,
        ...(m.tool_calls && { tool_calls: m.tool_calls }),
        ...(m.tool_call_id && { tool_call_id: m.tool_call_id }),
      })),
    ]

    // Get AI response
    let aiResponse = await chat(messages)

    // Handle tool calls
    const toolResults: Message[] = []
    let hasToolCalls = false

    if (aiResponse.tool_calls && aiResponse.tool_calls.length > 0) {
      hasToolCalls = true

      // Save assistant message with tool calls
      await supabase.from('messages').insert({
        chat_id: currentChatId,
        role: 'assistant',
        content: aiResponse.content || '',
        tool_calls: aiResponse.tool_calls,
      })

      // Execute each tool call
      for (const toolCall of aiResponse.tool_calls) {
        if (toolCall.type !== 'function') continue
        
        const args = JSON.parse(toolCall.function.arguments)
        const result = await executeTool(toolCall.function.name, args)

        // Save tool result
        await supabase.from('messages').insert({
          chat_id: currentChatId,
          role: 'tool',
          content: JSON.stringify(result),
          tool_call_id: toolCall.id,
        })

        toolResults.push({
          role: 'tool',
          tool_call_id: toolCall.id,
          content: JSON.stringify(result),
        })
      }

      // Get final response after tool execution
      const messagesWithTools: Message[] = [
        ...messages,
        {
          role: 'assistant',
          content: aiResponse.content || '',
          tool_calls: aiResponse.tool_calls,
        },
        ...toolResults,
      ]

      aiResponse = await chat(messagesWithTools)
    }

    // Save final assistant message
    await supabase.from('messages').insert({
      chat_id: currentChatId,
      role: 'assistant',
      content: aiResponse.content || '',
    })

    // Get tool results for response
    const { data: toolMessages } = await supabase
      .from('messages')
      .select('*')
      .eq('chat_id', currentChatId)
      .eq('role', 'tool')
      .order('created_at', { ascending: false })
      .limit(hasToolCalls ? 10 : 0)

    return NextResponse.json({
      chatId: currentChatId,
      message: aiResponse.content,
      toolResults: toolMessages?.map((m: Message) => ({
        id: m.tool_call_id,
        result: JSON.parse(m.content),
      })),
    })
  } catch (error) {
    console.error('Chat error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
