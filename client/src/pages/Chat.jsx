import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../api";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import ChatMessage from "../components/ChatMessage";
import ChatInput from "../components/ChatInput";

export default function Chat() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const justCreatedRef = useRef(null);
  const bottomRef = useRef(null);

  const refreshChats = useCallback(async () => {
    try {
      const { data } = await api.get("/chats");
      setChats(data.chats);
    } catch {
      // keep the current sidebar list if refreshing fails
    }
  }, []);

  useEffect(() => {
    refreshChats();
  }, [refreshChats]);

  useEffect(() => {
    if (!chatId) {
      setMessages([]);
      return;
    }
    // A chat we just created already has its messages on screen
    if (justCreatedRef.current === chatId) {
      justCreatedRef.current = null;
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get(`/chats/${chatId}`);
        if (!cancelled) setMessages(data.chat.messages);
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
          navigate("/chat", { replace: true });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [chatId, navigate]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const handleNewChat = () => {
    setError("");
    setMessages([]);
    setSidebarOpen(false);
    navigate("/chat");
  };

  const handleSelect = (id) => {
    setError("");
    setSidebarOpen(false);
    navigate(`/chat/${id}`);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this chat?")) return;
    try {
      await api.delete(`/chats/${id}`);
      setChats((prev) => prev.filter((chat) => chat._id !== id));
      if (id === chatId) navigate("/chat");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleSend = async (text) => {
    setError("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setSending(true);

    try {
      const { data } = await api.post("/chats/message", { chatId, message: text });
      setMessages(data.chat.messages);
      if (!chatId) {
        justCreatedRef.current = data.chat._id;
        navigate(`/chat/${data.chat._id}`);
      }
      refreshChats();
      return true;
    } catch (err) {
      setMessages((prev) => prev.slice(0, -1));
      setError(getErrorMessage(err));
      return false;
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-full">
      <Sidebar
        chats={chats}
        activeChatId={chatId}
        user={user}
        open={sidebarOpen}
        disabled={sending}
        onClose={() => setSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSelect={handleSelect}
        onDelete={handleDelete}
        onLogout={logout}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-neutral-800 px-4 py-3 md:hidden">
          <button onClick={() => setSidebarOpen(true)} aria-label="Open menu" className="text-xl">
            ☰
          </button>
          <span className="font-semibold">Nexora</span>
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6">
            {messages.length === 0 ? (
              <div className="mt-24 text-center">
                <h1 className="text-3xl font-semibold">Nexora</h1>
                <p className="mt-2 text-neutral-400">Ask me anything.</p>
              </div>
            ) : (
              messages.map((msg, index) => (
                <ChatMessage key={index} role={msg.role} content={msg.content} />
              ))
            )}
            {sending && <p className="animate-pulse text-neutral-400">Thinking…</p>}
            <div ref={bottomRef} />
          </div>
        </div>

        {error && (
          <p className="mx-auto w-full max-w-3xl px-4 pb-2 text-sm text-red-400">{error}</p>
        )}

        <ChatInput onSend={handleSend} disabled={sending} />
      </main>
    </div>
  );
}
