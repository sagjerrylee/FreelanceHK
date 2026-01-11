import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { ArrowLeft, Check, CheckCheck, Inbox as InboxIcon, MessageSquare, Send, User, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// Typing indicator component with animated dots
function TypingIndicator({ userName }: { userName: string }) {
  return (
    <div className="flex justify-start">
      <div className="bg-muted rounded-lg px-4 py-2 max-w-[70%]">
        <p className="text-xs font-medium mb-1 opacity-70">{userName}</p>
        <div className="flex items-center gap-1">
          <span className="text-sm text-muted-foreground">typing</span>
          <span className="flex gap-0.5">
            <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
          </span>
        </div>
      </div>
    </div>
  );
}

// New message indicator with animation
function NewMessageIndicator() {
  return (
    <div className="flex justify-center my-2">
      <div className="bg-primary/10 text-primary text-xs px-3 py-1 rounded-full animate-pulse">
        New message received
      </div>
    </div>
  );
}

export default function InboxPage() {
  const { user, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [selectedConversationId, setSelectedConversationId] = useState<number | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const [localMessages, setLocalMessages] = useState<any[]>([]);
  const [lastMessageTimestamp, setLastMessageTimestamp] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showNewMessageIndicator, setShowNewMessageIndicator] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastTypingUpdateRef = useRef<number>(0);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize audio for notification sound
  useEffect(() => {
    // Create a simple beep sound using Web Audio API
    audioRef.current = new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleQAXhLLV2pVfABZ2mMjTnWQAEGaHt8SdZwALWXaqt5tnAAhPZJqnnGkABkZYjJyXaQAERVGDlJFpAANDTnuNi2kAAkFLdYaGaQABP0lwgIFpAAE+R2x7fWkAAD1GaHh5aQAAPERldXZpAAA7Q2JydGkAADpCYHByaQAAOUFecG9pAAA4QF1ubmkAADc/XGxtaQAANj5bbGxpAAA2PlsA");
  }, []);

  // Play notification sound
  const playNotificationSound = useCallback(() => {
    if (soundEnabled && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {
        // Ignore autoplay errors
      });
    }
  }, [soundEnabled]);

  const { data: conversations, isLoading: conversationsLoading, refetch: refetchConversations } = 
    trpc.messaging.getConversations.useQuery(undefined, {
      enabled: !!user,
      refetchInterval: 10000, // Refetch every 10 seconds
    });

  // Initial messages fetch
  const { data: initialMessages, isLoading: messagesLoading, refetch: refetchMessages } = 
    trpc.messaging.getMessages.useQuery(
      { conversationId: selectedConversationId! },
      { 
        enabled: !!selectedConversationId,
      }
    );

  // Poll for new messages every 2 seconds
  const { data: newMessages } = trpc.messaging.getNewMessages.useQuery(
    { 
      conversationId: selectedConversationId!, 
      sinceTimestamp: lastMessageTimestamp || new Date(0).toISOString() 
    },
    { 
      enabled: !!selectedConversationId && !!lastMessageTimestamp,
      refetchInterval: 2000, // Poll every 2 seconds for real-time feel
    }
  );

  const { data: selectedConversation } = trpc.messaging.getConversation.useQuery(
    { conversationId: selectedConversationId! },
    { enabled: !!selectedConversationId }
  );

  // Query for typing users in the selected conversation
  const { data: typingUsers } = trpc.messaging.getTypingUsers.useQuery(
    { conversationId: selectedConversationId! },
    { 
      enabled: !!selectedConversationId,
      refetchInterval: 1000, // Poll every second for real-time feel
    }
  );

  // Poll for read receipts to update sent message status
  const { data: readReceipts } = trpc.messaging.getReadReceipts.useQuery(
    { conversationId: selectedConversationId! },
    {
      enabled: !!selectedConversationId && localMessages.some(m => m.isOwnMessage),
      refetchInterval: 3000, // Poll every 3 seconds for read status updates
    }
  );

  const sendMessageMutation = trpc.messaging.sendMessage.useMutation({
    onSuccess: (newMessage) => {
      setMessageInput("");
      // Add the new message to local state immediately for instant feedback
      if (newMessage) {
        const enrichedMessage = {
          ...newMessage,
          senderName: user?.name || "You",
          isOwnMessage: true,
        };
        setLocalMessages(prev => [...prev, enrichedMessage]);
        setLastMessageTimestamp(new Date().toISOString());
      }
      refetchConversations();
      // Clear typing status when message is sent
      if (selectedConversationId) {
        clearTypingMutation.mutate({ conversationId: selectedConversationId });
      }
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  // Mutation to update typing status
  const updateTypingMutation = trpc.messaging.updateTypingStatus.useMutation();
  
  // Mutation to clear typing status
  const clearTypingMutation = trpc.messaging.clearTypingStatus.useMutation();

  // Initialize local messages when initial messages are loaded
  useEffect(() => {
    if (initialMessages && initialMessages.length > 0) {
      setLocalMessages(initialMessages);
      // Set the timestamp of the last message
      const lastMsg = initialMessages[initialMessages.length - 1];
      if (lastMsg?.createdAt) {
        setLastMessageTimestamp(new Date(lastMsg.createdAt).toISOString());
      }
    } else if (initialMessages && initialMessages.length === 0) {
      setLocalMessages([]);
      setLastMessageTimestamp(new Date().toISOString());
    }
  }, [initialMessages]);

  // Update local messages with read receipts
  useEffect(() => {
    if (readReceipts && readReceipts.length > 0 && localMessages.length > 0) {
      const receiptMap = new Map(readReceipts.map(r => [r.messageId, r]));
      setLocalMessages(prev => prev.map(msg => {
        if (msg.isOwnMessage && receiptMap.has(msg.id)) {
          const receipt = receiptMap.get(msg.id)!;
          return {
            ...msg,
            isRead: receipt.isRead ? 1 : 0,
            readAt: receipt.readAt,
          };
        }
        return msg;
      }));
    }
  }, [readReceipts]);

  // Handle new messages from polling
  useEffect(() => {
    if (newMessages && newMessages.length > 0) {
      // Filter out messages we already have
      const existingIds = new Set(localMessages.map(m => m.id));
      const trulyNewMessages = newMessages.filter(m => !existingIds.has(m.id));
      
      if (trulyNewMessages.length > 0) {
        // Check if any new message is from someone else
        const hasNewFromOthers = trulyNewMessages.some(m => !m.isOwnMessage);
        
        if (hasNewFromOthers) {
          // Play sound and show indicator
          playNotificationSound();
          setShowNewMessageIndicator(true);
          setTimeout(() => setShowNewMessageIndicator(false), 3000);
        }
        
        setLocalMessages(prev => [...prev, ...trulyNewMessages]);
        
        // Update timestamp
        const lastMsg = trulyNewMessages[trulyNewMessages.length - 1];
        if (lastMsg?.createdAt) {
          setLastMessageTimestamp(new Date(lastMsg.createdAt).toISOString());
        }
        
        // Refetch conversations to update preview
        refetchConversations();
      }
    }
  }, [newMessages, localMessages, playNotificationSound, refetchConversations]);

  // Function to update typing status with throttling
  const updateTypingStatus = useCallback(() => {
    if (!selectedConversationId) return;
    
    const now = Date.now();
    // Only update if more than 2 seconds have passed since last update
    if (now - lastTypingUpdateRef.current > 2000) {
      lastTypingUpdateRef.current = now;
      updateTypingMutation.mutate({ conversationId: selectedConversationId });
    }
    
    // Clear any existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Set a timeout to clear typing status after 3 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      if (selectedConversationId) {
        clearTypingMutation.mutate({ conversationId: selectedConversationId });
      }
    }, 3000);
  }, [selectedConversationId, updateTypingMutation, clearTypingMutation]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [localMessages, typingUsers]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      setLocation("/");
    }
  }, [authLoading, user, setLocation]);

  // Clear typing status when conversation changes or component unmounts
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  // Reset state when switching conversations
  useEffect(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    lastTypingUpdateRef.current = 0;
    setLocalMessages([]);
    setLastMessageTimestamp(null);
    setShowNewMessageIndicator(false);
  }, [selectedConversationId]);

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedConversationId) return;
    
    sendMessageMutation.mutate({
      conversationId: selectedConversationId,
      content: messageInput.trim(),
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageInput(e.target.value);
    // Update typing status when user types
    if (e.target.value.trim()) {
      updateTypingStatus();
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-8">
          <Skeleton className="h-[600px] w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-foreground">{t('inbox.title')}</h1>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="text-muted-foreground"
          >
            {soundEnabled ? (
              <Volume2 className="h-5 w-5" />
            ) : (
              <VolumeX className="h-5 w-5" />
            )}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-220px)] min-h-[500px]">
          {/* Conversations List */}
          <Card className="lg:col-span-1 flex flex-col">
            <CardContent className="p-0 flex-1 flex flex-col">
              <div className="p-4 border-b">
                <h2 className="font-semibold text-lg flex items-center gap-2">
                  <InboxIcon className="h-5 w-5" />
                  {t('inbox.title')}
                </h2>
              </div>
              <ScrollArea className="flex-1">
                {conversationsLoading ? (
                  <div className="p-4 space-y-3">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-20 w-full" />
                    ))}
                  </div>
                ) : conversations && conversations.length > 0 ? (
                  <div className="divide-y">
                    {conversations.map((conv) => (
                      <button
                        key={conv.id}
                        onClick={() => setSelectedConversationId(conv.id)}
                        className={cn(
                          "w-full p-4 text-left hover:bg-muted/50 transition-colors",
                          selectedConversationId === conv.id && "bg-muted"
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {conv.otherParticipant?.profilePicture ? (
                              <img
                                src={conv.otherParticipant.profilePicture}
                                alt={conv.otherParticipant?.name || "User"}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <User className="h-5 w-5 text-primary" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-medium truncate">
                                {conv.otherParticipant?.name || "Unknown User"}
                              </p>
                              {conv.lastMessageAt && (
                                <span className="text-xs text-muted-foreground flex-shrink-0">
                                  {format(new Date(conv.lastMessageAt), "MMM d")}
                                </span>
                              )}
                            </div>
                            {conv.jobTitle && (
                              <p className="text-xs text-primary truncate">
                                {t('inbox.regarding')}: {conv.jobTitle}
                              </p>
                            )}
                            {conv.lastMessagePreview && (
                              <p className="text-sm text-muted-foreground truncate mt-1">
                                {conv.lastMessagePreview}
                              </p>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground">
                    <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="font-medium">{t('inbox.noConversations')}</p>
                    <p className="text-sm mt-2">{t('inbox.startConversation')}</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Messages Area */}
          <Card className="lg:col-span-2 flex flex-col">
            <CardContent className="p-0 flex-1 flex flex-col">
              {selectedConversationId && selectedConversation ? (
                <>
                  {/* Conversation Header */}
                  <div className="p-4 border-b flex items-center gap-3">
                    <button 
                      onClick={() => setSelectedConversationId(null)}
                      className="lg:hidden p-1 hover:bg-muted rounded"
                    >
                      <ArrowLeft className="h-5 w-5" />
                    </button>
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                      {selectedConversation.otherParticipant?.profilePicture ? (
                        <img
                          src={selectedConversation.otherParticipant.profilePicture}
                          alt={selectedConversation.otherParticipant?.name || "User"}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="h-5 w-5 text-primary" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">
                        {selectedConversation.otherParticipant?.name || "Unknown User"}
                      </p>
                      {selectedConversation.jobTitle && (
                        <p className="text-sm text-muted-foreground">
                          {t('inbox.regarding')}: {selectedConversation.jobTitle}
                        </p>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        Live
                      </span>
                    </div>
                  </div>

                  {/* Messages */}
                  <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
                    {messagesLoading ? (
                      <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                          <Skeleton key={i} className="h-16 w-3/4" />
                        ))}
                      </div>
                    ) : localMessages && localMessages.length > 0 ? (
                      <div className="space-y-4">
                        {localMessages.map((msg, index) => (
                          <div key={msg.id || `msg-${index}`}>
                            <div
                              className={cn(
                                "flex",
                                msg.isOwnMessage ? "justify-end" : "justify-start"
                              )}
                            >
                              <div
                                className={cn(
                                  "max-w-[70%] rounded-lg px-4 py-2 transition-all",
                                  msg.isOwnMessage
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted",
                                  // Add animation for new messages
                                  index === localMessages.length - 1 && "animate-in fade-in slide-in-from-bottom-2 duration-300"
                                )}
                              >
                                {!msg.isOwnMessage && (
                                  <p className="text-xs font-medium mb-1 opacity-70">
                                    {msg.senderName}
                                  </p>
                                )}
                                <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                                <div className={cn(
                                  "flex items-center gap-1 mt-1",
                                  msg.isOwnMessage ? "justify-end" : ""
                                )}>
                                  <span className={cn(
                                    "text-xs",
                                    msg.isOwnMessage ? "text-primary-foreground/70" : "text-muted-foreground"
                                  )}>
                                    {format(new Date(msg.createdAt), "h:mm a")}
                                  </span>
                                  {msg.isOwnMessage && (
                                    <span className="flex items-center">
                                      {msg.isRead === 1 || msg.readAt ? (
                                        <CheckCheck className={cn(
                                          "h-3.5 w-3.5",
                                          msg.readAt ? "text-blue-400" : "text-primary-foreground/70"
                                        )} />
                                      ) : (
                                        <Check className="h-3.5 w-3.5 text-primary-foreground/70" />
                                      )}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                        {/* New Message Indicator */}
                        {showNewMessageIndicator && <NewMessageIndicator />}
                        {/* Typing Indicator */}
                        {typingUsers && typingUsers.length > 0 && (
                          <TypingIndicator 
                            userName={typingUsers[0].userName || "Someone"} 
                          />
                        )}
                        <div ref={messagesEndRef} />
                      </div>
                    ) : (
                      <div className="h-full flex items-center justify-center text-muted-foreground">
                        <p>{t('inbox.noMessages')}</p>
                      </div>
                    )}
                  </ScrollArea>

                  {/* Message Input */}
                  <div className="p-4 border-t">
                    <div className="flex gap-2">
                      <Input
                        value={messageInput}
                        onChange={handleInputChange}
                        onKeyPress={handleKeyPress}
                        placeholder={t('inbox.typeMessage')}
                        className="flex-1"
                        maxLength={2000}
                      />
                      <Button
                        onClick={handleSendMessage}
                        disabled={!messageInput.trim() || sendMessageMutation.isPending}
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <MessageSquare className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">{t('inbox.selectConversation')}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
