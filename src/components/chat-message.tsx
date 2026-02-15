'use client'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Card } from '@/components/ui/card'
import { User, Bot, Image as ImageIcon, Instagram } from 'lucide-react'

interface ToolResult {
  id: string
  result: {
    success: boolean
    data?: {
      imageUrl?: string
      posts?: Array<{
        id: string
        caption?: string
        imageUrl?: string
        likesCount?: number
        ownerUsername?: string
      }>
    }
    error?: string
  }
}

interface Message {
  id: string
  role: 'user' | 'assistant' | 'tool' | 'system'
  content: string
  tool_call_id?: string
}

interface ChatMessageProps {
  message: Message
  toolResults?: ToolResult[]
}

export function ChatMessage({ message, toolResults }: ChatMessageProps) {
  if (message.role === 'tool') {
    const toolResult = toolResults?.find(tr => tr.id === message.tool_call_id)
    
    if (!toolResult?.result.success) {
      return (
        <div className="flex justify-center">
          <Card className="p-3 bg-destructive/10 border-destructive/20 max-w-md">
            <p className="text-sm text-destructive">
              Tool error: {toolResult?.result.error || 'Unknown error'}
            </p>
          </Card>
        </div>
      )
    }

    const { data } = toolResult.result

    if (data?.imageUrl) {
      return (
        <div className="flex justify-center">
          <Card className="p-3 max-w-md">
            <div className="flex items-center gap-2 mb-2">
              <ImageIcon className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">Generated Image</span>
            </div>
            <img
              src={data.imageUrl}
              alt="Generated"
              className="rounded-lg w-full"
            />
          </Card>
        </div>
      )
    }

    if (data?.posts) {
      return (
        <div className="flex justify-center">
          <Card className="p-3 max-w-lg">
            <div className="flex items-center gap-2 mb-3">
              <Instagram className="w-4 h-4 text-pink-500" />
              <span className="text-sm font-medium">
                Instagram Posts ({data.posts.length})
              </span>
            </div>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {data.posts.map((post, index) => (
                <div key={post.id || index} className="border-b last:border-0 pb-2">
                  {post.imageUrl && (
                    <img
                      src={post.imageUrl}
                      alt="Post"
                      className="rounded-lg w-full mb-2"
                    />
                  )}
                  {post.caption && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {post.caption}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-1">
                    {post.ownerUsername && (
                      <span className="text-xs font-medium">
                        @{post.ownerUsername}
                      </span>
                    )}
                    {post.likesCount !== undefined && (
                      <span className="text-xs text-muted-foreground">
                        {post.likesCount.toLocaleString()} likes
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )
    }

    return null
  }

  const isUser = message.role === 'user'

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <Avatar className="w-8 h-8">
        <AvatarFallback className={isUser ? 'bg-primary text-primary-foreground' : 'bg-secondary'}>
          {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
        </AvatarFallback>
      </Avatar>
      <div
        className={`
          rounded-2xl px-4 py-2.5 max-w-[80%]
          ${isUser 
            ? 'bg-primary text-primary-foreground' 
            : 'bg-secondary'
          }
        `}
      >
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  )
}
