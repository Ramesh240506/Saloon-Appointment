import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Send,
  MessageCircle,
  MoreVertical,
  Phone,
  Video,
  Paperclip,
  Smile,
  Search,
  Circle,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: Date;
  status: "sent" | "delivered" | "read";
}

interface Conversation {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  lastTime: string;
  unread: number;
  online: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

const formatTime = (date: Date) =>
  date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

// ─── Component ────────────────────────────────────────────────────────────────

const Chat = () => {
  const { studentId } = useParams<{ studentId: string }>();
  const navigate = useNavigate();

  // The "current user" is the instructor (you). studentId is who you're talking to.
  const ME = "me";

  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Placeholder conversations list (replace with real data when adding socket.io)
  const [conversations] = useState<Conversation[]>([
    {
      id: studentId ?? "1",
      name: "Student",
      avatar: "",
      lastMessage: "No messages yet",
      lastTime: "",
      unread: 0,
      online: true,
    },
  ]);

  const activeConversation = conversations.find((c) => c.id === studentId);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  const handleInput = () => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = "auto";
      ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
    }
  };

  const handleSend = () => {
    const text = inputText.trim();
    if (!text) return;

    const newMsg: Message = {
      id: crypto.randomUUID(),
      senderId: ME,
      text,
      timestamp: new Date(),
      status: "sent",
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col">
      {/* ── Top Nav ─────────────────────────────────────────────────── */}
      <header className="border-b border-yellow-400/20 bg-black sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-yellow-400">
            SkillSwap
          </Link>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-yellow-400 hover:text-yellow-300 transition-colors font-medium"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
        </div>
      </header>

      {/* ── Chat Layout ──────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 gap-4">
        {/* ── Sidebar ─────────────────────────────────────────────── */}
        <aside className="hidden md:flex flex-col w-72 xl:w-80 bg-gray-900 border border-yellow-500/20 rounded-xl overflow-hidden flex-shrink-0">
          {/* Sidebar header */}
          <div className="p-4 border-b border-yellow-500/20">
            <h2 className="text-lg font-bold text-yellow-400 mb-3 flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              Messages
            </h2>
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search conversations…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-black border border-yellow-500/20 rounded-lg pl-9 pr-3 py-2 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-yellow-500/50 transition-colors"
              />
            </div>
          </div>

          {/* Conversation list */}
          <div className="flex-1 overflow-y-auto">
            {conversations
              .filter((c) =>
                c.name.toLowerCase().includes(searchQuery.toLowerCase())
              )
              .map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => navigate(`/chat/${conv.id}`)}
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-yellow-500/5 transition-colors border-b border-yellow-500/10 text-left ${
                    conv.id === studentId ? "bg-yellow-500/10" : ""
                  }`}
                >
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                      <span className="text-yellow-400 font-bold text-sm">
                        {getInitials(conv.name)}
                      </span>
                    </div>
                    {conv.online && (
                      <Circle className="absolute bottom-0 right-0 w-3.5 h-3.5 text-green-400 fill-green-400 stroke-gray-900 stroke-2" />
                    )}
                  </div>

                  {/* Text */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-white truncate">
                        {conv.name}
                      </span>
                      <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                        {conv.lastTime}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 truncate">
                      {conv.lastMessage}
                    </p>
                  </div>

                  {/* Unread badge */}
                  {conv.unread > 0 && (
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-yellow-500 text-black text-xs font-bold flex items-center justify-center">
                      {conv.unread}
                    </span>
                  )}
                </button>
              ))}
          </div>
        </aside>

        {/* ── Main Chat Area ───────────────────────────────────────── */}
        <div className="flex-1 flex flex-col bg-gray-900 border border-yellow-500/20 rounded-xl overflow-hidden min-h-0">
          {activeConversation ? (
            <>
              {/* Chat Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-yellow-500/20 bg-black/40 flex-shrink-0">
                <div className="flex items-center gap-3">
                  {/* Mobile back */}
                  <button
                    onClick={() => navigate(-1)}
                    className="md:hidden text-yellow-400 mr-1"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>

                  {/* Avatar */}
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                      <span className="text-yellow-400 font-bold text-sm">
                        {getInitials(activeConversation.name)}
                      </span>
                    </div>
                    {activeConversation.online && (
                      <Circle className="absolute bottom-0 right-0 w-3.5 h-3.5 text-green-400 fill-green-400 stroke-gray-900 stroke-2" />
                    )}
                  </div>

                  <div>
                    <p className="font-semibold text-white text-sm">
                      {activeConversation.name}
                    </p>
                    <p className="text-xs text-green-400">
                      {activeConversation.online ? "Online" : "Offline"}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-gray-400 hover:text-yellow-400 transition-colors">
                    <Phone className="w-4 h-4" />
                  </button>
                  <button className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-gray-400 hover:text-yellow-400 transition-colors">
                    <Video className="w-4 h-4" />
                  </button>
                  <button className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-gray-400 hover:text-yellow-400 transition-colors">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto px-5 py-6 space-y-4 min-h-0">
                {messages.length === 0 ? (
                  /* Empty state */
                  <div className="flex flex-col items-center justify-center h-full text-center gap-4 py-10">
                    <div className="w-20 h-20 rounded-full bg-yellow-500/10 flex items-center justify-center">
                      <MessageCircle className="w-10 h-10 text-yellow-500" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-yellow-400 mb-1">
                        Start the conversation
                      </h3>
                      <p className="text-gray-500 text-sm max-w-xs">
                        Send a message to get in touch with{" "}
                        {activeConversation.name}.
                      </p>
                    </div>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.senderId === ME;
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                      >
                        {/* Other person avatar */}
                        {!isMe && (
                          <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0 mr-2 mt-auto">
                            <span className="text-yellow-400 font-bold text-xs">
                              {getInitials(activeConversation.name)}
                            </span>
                          </div>
                        )}

                        <div
                          className={`max-w-[70%] flex flex-col gap-1 ${
                            isMe ? "items-end" : "items-start"
                          }`}
                        >
                          <div
                            className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                              isMe
                                ? "bg-yellow-500 text-black rounded-br-sm font-medium"
                                : "bg-gray-800 text-gray-100 rounded-bl-sm border border-yellow-500/10"
                            }`}
                          >
                            {msg.text}
                          </div>
                          <span className="text-xs text-gray-600">
                            {formatTime(msg.timestamp)}
                            {isMe && (
                              <span className="ml-1 text-gray-600">
                                {msg.status === "read"
                                  ? "✓✓"
                                  : msg.status === "delivered"
                                  ? "✓✓"
                                  : "✓"}
                              </span>
                            )}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Bar */}
              <div className="flex-shrink-0 px-4 py-3 border-t border-yellow-500/20 bg-black/40">
                <div className="flex items-end gap-2">
                  {/* Attachment */}
                  <button className="flex-shrink-0 w-9 h-9 rounded-lg bg-gray-800 hover:bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-gray-400 hover:text-yellow-400 transition-colors mb-0.5">
                    <Paperclip className="w-4 h-4" />
                  </button>

                  {/* Text input */}
                  <div className="flex-1 relative">
                    <textarea
                      ref={textareaRef}
                      rows={1}
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onInput={handleInput}
                      onKeyDown={handleKeyDown}
                      placeholder="Type a message… (Enter to send)"
                      className="w-full bg-gray-800 border border-yellow-500/20 rounded-xl px-4 py-2.5 pr-10 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-yellow-500/50 resize-none transition-colors leading-relaxed"
                      style={{ maxHeight: "120px" }}
                    />
                    <button className="absolute right-2.5 bottom-2.5 text-gray-500 hover:text-yellow-400 transition-colors">
                      <Smile className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Send */}
                  <button
                    onClick={handleSend}
                    disabled={!inputText.trim()}
                    className="flex-shrink-0 w-9 h-9 rounded-lg bg-yellow-500 hover:bg-yellow-400 disabled:bg-gray-700 disabled:cursor-not-allowed flex items-center justify-center text-black transition-colors mb-0.5"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-gray-600 mt-1.5 pl-1">
                  Press <kbd className="bg-gray-700 text-gray-400 px-1 py-0.5 rounded text-xs">Enter</kbd> to send &middot;{" "}
                  <kbd className="bg-gray-700 text-gray-400 px-1 py-0.5 rounded text-xs">Shift + Enter</kbd> for new line
                </p>
              </div>
            </>
          ) : (
            /* No active conversation */
            <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-8">
              <div className="w-20 h-20 rounded-full bg-yellow-500/10 flex items-center justify-center">
                <MessageCircle className="w-10 h-10 text-yellow-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-yellow-400 mb-1">
                  No conversation selected
                </h3>
                <p className="text-gray-500 text-sm">
                  Select a student from the list to start chatting.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;
