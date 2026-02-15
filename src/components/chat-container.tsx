'use client'

import { useState, useEffect, useRef } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { ChatMessage } from './chat-message'
import { ChatInput } from './chat-input'
import { ChatSidebar } from './chat-sidebar'
import { Loader2, Bot } from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant' | 'tool' | 'system'
  content: string
  tool_call_id?: string
}

interface ToolResult {
  id: string
  result: {
    success: boolean
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data?: any
    error?: string
  }
}

export function ChatContainer() {
  const [messages, setMessages] = useState<Message[]>([])
  const [toolResults, setToolResults] = useState<ToolResult[]>([])
  const [currentChatId, setCurrentChatId] = useState<string | undefined>()
  const [isLoading, setIsLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const loadChat = async (chatId: string) => {
    try {
      const res = await fetch(`/api/chats/${chatId}`)
      const data = await res.json()

      if (data.messages) {
        const formattedMessages: Message[] = data.messages.map((m: Message) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          tool_call_id: m.tool_call_id,
        }))
        
        setMessages(formattedMessages.filter((m) => m.role !== 'system'))
        
        // Extract tool results
        const toolMsgs = data.messages.filter((m: Message) => m.role === 'tool')
        setToolResults(toolMsgs.map((m: Message) => ({
          id: m.tool_call_id || '',
          result: JSON.parse(m.content),
        })))
        
        setCurrentChatId(chatId)
      }
    } catch (error) {
      console.error('Failed to load chat:', error)
    }
  }

  const handleSendMessage = async (content: string) => {
    setIsLoading(true)

    // Add user message immediately
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
    }
    setMessages(prev => [...prev, userMessage])

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: currentChatId,
          message: content,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to send message')
      }

      // Add assistant message
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.message,
      }
      setMessages(prev => [...prev, assistantMessage])

      // Add tool results if any
      if (data.toolResults) {
        const toolMessages: Message[] = data.toolResults.map((tr: { id: string; result: unknown }) => ({
          id: `${Date.now()}-${tr.id}`,
          role: 'tool',
          content: JSON.stringify(tr.result),
          tool_call_id: tr.id,
        }))
        setMessages(prev => [...prev, ...toolMessages])

        setToolResults(prev => [
          ...prev,
          ...data.toolResults.map((tr: { id: string; result: unknown }) => ({
            id: tr.id,
            result: tr.result,
          })),
        ])
      }

      // Update chat ID if new
      if (!currentChatId && data.chatId) {
        setCurrentChatId(data.chatId)
      }
    } catch (error) {
      console.error('Chat error:', error)
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: 'Sorry, an error occurred. Please try again.',
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleNewChat = () => {
    setMessages([])
    setToolResults([])
    setCurrentChatId(undefined)
  }

  return (
    <div className="flex h-screen">
      <ChatSidebar
        currentChatId={currentChatId}
        onChatSelect={loadChat}
        onNewChat={handleNewChat}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="border-b p-4 flex items-center gap-3">
          <div className="w-8 h-8 md:hidden" /> {/* Spacer for mobile menu button */}
          <Bot className="w-6 h-6 text-primary" />
          <div>
            <h1 className="font-semibold">AI Assistant</h1>
            <p className="text-xs text-muted-foreground">
              Image generation & Instagram tools
            </p>
          </div>
        </div>

        {/* Messages */}
        <ScrollArea ref={scrollRef} className="flex-1 p-4">
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground py-12">
                <Bot className="w-16 h-16 mb-4 text-primary/50" />
                <h2 className="text-xl font-semibold mb-2">Start a conversation</h2>
                <p className="text-sm max-w-md">
                  I can help you generate images, search Instagram, and more.
                  Try asking me to generate an image or find popular Instagram posts!
                </p>
              </div>
            ) : (
              messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  toolResults={toolResults}
                />
              ))
            )}
            {isLoading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
                <div className="rounded-2xl px-4 py-2.5 bg-secondary">
                  <p className="text-sm text-muted-foreground">Thinking...</p>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input */}
        <ChatInput onSend={handleSendMessage} isLoading={isLoading} />
      </div>
    </div>
  )
}
