import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import BackdropWithSpinner from "@/components/ui/backdropwithspinner";
import backendClient from "@/backendClient";
import { Calendar, Clock, MapPin, Sparkles } from "lucide-react";

interface Message {
  id: string;
  sender: "user" | "friend" | "connectify" | "scheduled";
  text: string;
  timestamp: Date;
  scheduleDetails?: {
    date: string;
    time: string;
    location: string;
  };
  rsvpStatus?: "pending" | "accepted";
}

const Chat = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [schedulerOpen, setSchedulerOpen] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [scheduleLocation, setScheduleLocation] = useState("");
  const [showCelebration, setShowCelebration] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const currentUser = location.state?.current_user || "You";
  const friendName = location.state?.friend_name || "Friend";
  const currentQuery = location.state?.current_query || "";
  const friendQuery = location.state?.friend_query || "";
  const similarity = location.state?.similarity || 0;

  useEffect(() => {
    const generateIceBreaker = async () => {
      try {
        setLoading(true);
        const response = await backendClient.post("/ice-breaker", {
          current_user_query: currentQuery,
          friend_query: friendQuery,
          current_user_name: currentUser,
          friend_name: friendName
        });
        
        const iceBreaker: Message = {
          id: Date.now().toString(),
          sender: "connectify",
          text: response.data.message,
          timestamp: new Date()
        };
        
        setMessages([iceBreaker]);
      } catch (error: any) {
        console.error("Error generating ice breaker:", error);
        // Fallback message
        const fallback: Message = {
          id: Date.now().toString(),
          sender: "connectify",
          text: `Hey ${currentUser}! 👋 We found ${friendName}, who shares similar interests with you! This could be the start of a great connection. Say hello!`,
          timestamp: new Date()
        };
        setMessages([fallback]);
      } finally {
        setLoading(false);
      }
    };

    if (currentQuery && friendQuery) {
      generateIceBreaker();
    } else {
      setLoading(false);
    }
  }, [currentQuery, friendQuery, currentUser, friendName]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || sending) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: newMessage.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const messageText = newMessage.trim();
    setNewMessage("");
    setSending(true);

    try {
      // Get AI agent reply
      const response = await backendClient.post("/chat-reply", {
        user_message: messageText,
        friend_name: friendName,
        friend_query: friendQuery,
        conversation_history: messages.map(m => ({
          role: m.sender === "user" ? "user" : "assistant",
          content: m.text
        }))
      });

      const aiReply: Message = {
        id: (Date.now() + 1).toString(),
        sender: "friend",
        text: response.data.reply,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiReply]);

      // Check if scheduled connect was sent
      if (response.data.scheduled_connect && response.data.schedule_details) {
        // Add scheduled connect message
        setTimeout(() => {
          const scheduledMessage: Message = {
            id: (Date.now() + 2).toString(),
            sender: "scheduled",
            text: `📅 Scheduled Connect from ${friendName}`,
            timestamp: new Date(),
            scheduleDetails: response.data.schedule_details,
            rsvpStatus: "pending"
          };
          setMessages(prev => [...prev, scheduledMessage]);
        }, 1000);
      }
    } catch (error: any) {
      console.error("Error getting reply:", error);
      const errorReply: Message = {
        id: (Date.now() + 1).toString(),
        sender: "friend",
        text: "I'm having trouble responding right now. Could you try again?",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorReply]);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleScheduleSubmit = () => {
    if (!scheduleDate || !scheduleTime || !scheduleLocation) {
      alert("Please fill in all fields");
      return;
    }

    const scheduledMessage: Message = {
      id: Date.now().toString(),
      sender: "scheduled",
      text: `📅 Scheduled Connect with ${friendName}`,
      timestamp: new Date(),
      scheduleDetails: {
        date: scheduleDate,
        time: scheduleTime,
        location: scheduleLocation
      },
      rsvpStatus: "pending"
    };

    setMessages(prev => [...prev, scheduledMessage]);
    setSchedulerOpen(false);
    setScheduleDate("");
    setScheduleTime("");
    setScheduleLocation("");
  };

  const handleRSVP = (messageId: string) => {
    setMessages(prev => 
      prev.map(msg => 
        msg.id === messageId 
          ? { ...msg, rsvpStatus: "accepted" as const }
          : msg
      )
    );
    
    // Track that user has met this friend
    const metFriends = JSON.parse(localStorage.getItem('metFriends') || '[]');
    const newMetFriend = {
      friend_name: friendName,
      friend_query: friendQuery,
      met_at: new Date().toISOString()
    };
    
    // Check if already exists
    const exists = metFriends.some((f: any) => f.friend_name === friendName);
    if (!exists) {
      metFriends.push(newMetFriend);
      localStorage.setItem('metFriends', JSON.stringify(metFriends));
    }
    
    // Show celebration
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 3000);
  };

  if (loading) {
    return <BackdropWithSpinner />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex flex-col relative">
      {/* Celebration Animation */}
      {showCelebration && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-8xl animate-bounce">
              🎉
            </div>
          </div>
          {/* Fireworks emojis scattered around */}
          <div className="absolute top-1/4 left-1/4 text-5xl animate-pulse">
            🎊
          </div>
          <div className="absolute top-1/4 right-1/4 text-5xl animate-pulse" style={{ animationDelay: '0.2s' }}>
            ✨
          </div>
          <div className="absolute bottom-1/4 left-1/4 text-5xl animate-pulse" style={{ animationDelay: '0.4s' }}>
            🎈
          </div>
          <div className="absolute bottom-1/4 right-1/4 text-5xl animate-pulse" style={{ animationDelay: '0.6s' }}>
            🎁
          </div>
          <div className="absolute top-1/2 left-1/6 text-4xl animate-pulse" style={{ animationDelay: '0.1s' }}>
            🎉
          </div>
          <div className="absolute top-1/2 right-1/6 text-4xl animate-pulse" style={{ animationDelay: '0.3s' }}>
            🎊
          </div>
          <div className="absolute top-1/3 left-1/2 text-4xl animate-pulse" style={{ animationDelay: '0.5s' }}>
            ✨
          </div>
          <div className="absolute bottom-1/3 left-1/2 text-4xl animate-pulse" style={{ animationDelay: '0.7s' }}>
            🎈
          </div>
          <div className="absolute top-1/6 left-1/2 text-3xl animate-pulse" style={{ animationDelay: '0.2s' }}>
            🎁
          </div>
          <div className="absolute bottom-1/6 right-1/3 text-3xl animate-pulse" style={{ animationDelay: '0.4s' }}>
            🎉
          </div>
        </div>
      )}

      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg rounded-none">
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              onClick={() => navigate(-1)}
              variant="ghost"
              className="text-white hover:bg-white/20"
            >
              ← Back
            </Button>
            <div>
              <h2 className="text-xl font-bold">{friendName}</h2>
              <p className="text-sm opacity-90">{similarity}% Match</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => navigate("/memory-wall", {
                state: {
                  current_user: currentUser
                }
              })}
              variant="ghost"
              className="text-white hover:bg-white/20 border border-white/30"
            >
              📸 Memory Wall
            </Button>
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold">
              {friendName.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
      </Card>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-w-4xl mx-auto w-full pb-24">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.sender === "user" 
                ? "justify-end" 
                : message.sender === "connectify" || message.sender === "scheduled"
                ? "justify-center"
                : "justify-start"
            }`}
          >
            <div
              className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                message.sender === "user"
                  ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                  : message.sender === "connectify"
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg border-2 border-purple-300"
                  : message.sender === "scheduled"
                  ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg border-2 border-blue-300"
                  : "bg-white text-gray-800 shadow-md"
              }`}
            >
              {message.sender === "connectify" && (
                <div className="text-xs font-semibold mb-1 opacity-90 flex items-center gap-1">
                  <span>✨</span>
                  <span>CONNECTIFY</span>
                </div>
              )}
              
              {message.sender === "scheduled" && (
                <div className="text-xs font-semibold mb-2 opacity-90 flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>SCHEDULED CONNECT</span>
                </div>
              )}

              <p className="text-sm whitespace-pre-wrap">{message.text}</p>

              {message.sender === "scheduled" && message.scheduleDetails && (
                <div className="mt-3 pt-3 border-t border-white/30 space-y-2">
                  <div className="flex items-center gap-2 text-xs">
                    <Calendar className="w-3 h-3" />
                    <span>{message.scheduleDetails.date}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <Clock className="w-3 h-3" />
                    <span>{message.scheduleDetails.time}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <MapPin className="w-3 h-3" />
                    <span>{message.scheduleDetails.location}</span>
                  </div>
                  
                  {message.rsvpStatus === "pending" && (
                    <Button
                      onClick={() => handleRSVP(message.id)}
                      className="mt-3 w-full bg-white text-purple-600 hover:bg-white/90 text-xs font-semibold"
                    >
                      RSVP Yes! 🎉
                    </Button>
                  )}
                  
                  {message.rsvpStatus === "accepted" && (
                    <div className="mt-2 text-xs font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>RSVP Confirmed! 🎉</span>
                    </div>
                  )}
                </div>
              )}

              <p className={`text-xs mt-1 ${
                message.sender === "user" || message.sender === "connectify" || message.sender === "scheduled"
                  ? "text-white/70" 
                  : "text-gray-500"
              }`}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        
        {sending && (
          <div className="flex justify-start">
            <div className="bg-white rounded-2xl px-4 py-3 shadow-md">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Scheduler Button - Big and Prominent */}
      <div className="fixed bottom-24 right-4 z-40">
        <Button
          onClick={() => setSchedulerOpen(true)}
          className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-6 rounded-full shadow-2xl text-lg font-bold flex items-center gap-2 h-auto"
          size="lg"
        >
          <Calendar className="w-6 h-6" />
          Schedule Meet
        </Button>
      </div>

      {/* Message Input */}
      <Card className="bg-white border-t-2 border-purple-200 rounded-none fixed bottom-0 left-0 right-0 z-30">
        <div className="p-4 flex gap-2 max-w-4xl mx-auto w-full">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            className="flex-1 h-12 rounded-lg border-2 border-gray-300 focus:border-purple-500"
            disabled={sending}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || sending}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 h-12 rounded-lg font-semibold disabled:opacity-50"
          >
            Send
          </Button>
        </div>
      </Card>

      {/* Scheduler Modal */}
      <Sheet open={schedulerOpen} onOpenChange={setSchedulerOpen}>
        <SheetContent className="bg-white">
          <SheetHeader>
            <SheetTitle className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Schedule a Meet
            </SheetTitle>
            <SheetDescription>
              Plan your connection with {friendName}
            </SheetDescription>
          </SheetHeader>
          
          <div className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="date" className="text-sm font-semibold">
                Date
              </Label>
              <Input
                id="date"
                type="date"
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
                className="w-full h-12"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="time" className="text-sm font-semibold">
                Time
              </Label>
              <Input
                id="time"
                type="time"
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
                className="w-full h-12"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="location" className="text-sm font-semibold">
                Location
              </Label>
              <Input
                id="location"
                type="text"
                value={scheduleLocation}
                onChange={(e) => setScheduleLocation(e.target.value)}
                placeholder="e.g., Central Park Coffee Shop"
                className="w-full h-12"
              />
            </div>
            
            <Button
              onClick={handleScheduleSubmit}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white h-12 mt-4 font-semibold"
            >
              Schedule Connect
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default Chat;
