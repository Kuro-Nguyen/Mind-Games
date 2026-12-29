'use client'

import { useState, useEffect, useRef } from 'react'
import { MessageCircle, X, Send } from 'lucide-react'
import { useAuth } from '@/components/auth-provider'
import { db } from '@/lib/firebase'
import { ref, onValue, orderByKey, query, limitToLast, push, serverTimestamp } from 'firebase/database'
import { useLanguage } from '@/components/language-provider'
import { toast } from 'sonner'

type ChatMessage = { id: string; senderId: string; text: string }

export function PvpChat({ matchId }: { matchId: string }) {
  const { user } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const vi = useLanguage().locale === 'vi'
  const [guestId, setGuestId] = useState<string | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputText, setInputText] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  const code = matchId.toUpperCase()
  const chatPath = guestId ? 'roomChats/' + code + '/' + guestId : null
  useEffect(() => {
    if (!user) return
    return onValue(ref(db, 'rooms/' + code + '/guestId'), snap => {
      setGuestId(snap.val())
      setMessages([])
    }, () => setGuestId(null))
  }, [code, user])

  useEffect(() => {
    if (!chatPath || !isOpen) return
    setUnavailable(false)
    const recent = query(ref(db, chatPath), orderByKey(), limitToLast(50))
    return onValue(recent, snapshot => {
      const next: ChatMessage[] = []
      snapshot.forEach(child => {
        next.push({ id: child.key, ...child.val() })
      })
      setMessages(next)
    }, () => setUnavailable(true))
  }, [chatPath, isOpen])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    const text = inputText.trim()
    if (!text || !user || !chatPath) return
    setInputText('')
    try {
      await push(ref(db, chatPath), { text, senderId: user.uid, timestamp: serverTimestamp() })
    } catch {
      setInputText(prev => prev || text)
      toast.error(vi ? 'Không gửi được tin nhắn.' : 'Message could not be sent.')
    }
  }

  if (!chatPath) return null
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="mb-4 flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xl w-[90vw] sm:w-80 h-96 animate-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border bg-muted/50 px-4 py-3">
            <h3 className="font-semibold text-sm">Match Chat</h3>
            <button
              aria-label="Close chat"
              onClick={() => setIsOpen(false)}
              className="rounded p-1 hover:bg-muted text-muted-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
            {unavailable ? <p role="alert">{vi ? 'Chat chưa khả dụng.' : 'Chat unavailable.'}</p> : messages.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground italic">
                No messages yet. Say hi!
              </div>
            ) : (
              messages.map((msg) => {
                const isMe = msg.senderId === user?.uid
                return (
                  <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <span className="text-[10px] text-muted-foreground mb-1 px-1">
                      {isMe ? (vi ? 'Bạn' : 'You') : (vi ? 'Đối thủ' : 'Opponent')}
                    </span>
                    <div
                      className={`max-w-[85%] break-words rounded-2xl px-3 py-2 text-sm ${
                        isMe
                          ? 'bg-primary text-primary-foreground rounded-tr-sm'
                          : 'bg-secondary text-secondary-foreground rounded-tl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-border p-3">
            <input
              maxLength={500}
              type="text"
              placeholder="Type a message..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 rounded-full border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              aria-label="Send"
              type="submit"
              disabled={unavailable || !inputText.trim()}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-50 hover:bg-primary/90 transition-colors"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Toggle Button */}
      {!isOpen && (
        <button
          aria-label="Open chat"
          onClick={() => setIsOpen(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg hover:scale-105 active:scale-95 transition-transform"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      )}
    </div>
  )
}
