import { useState, useEffect, useRef } from "react";
import API from "../api/axios";

const ChatBot = ({ symptomHistoryId }) => {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! I'm your health assistant. I've reviewed your symptom analysis. Do you have any follow-up questions about these symptoms or the next steps you should take?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      // Send the current message and history to the backend
      const chatHistory = messages.map(m => ({ role: m.role, content: m.content }));
      chatHistory.push(userMessage);

      const { data } = await API.post("/chat", { 
        messages: chatHistory, 
        symptomHistoryId 
      });

      const assistantMessage = {
        role: "assistant",
        content:
          data.data?.content ||
          data.data?.message ||
          "I received your question, but could not format a response. Please try again.",
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.";
      setMessages(prev => [
        ...prev, 
        { role: "assistant", content: errorMessage }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatbot-wrapper animate-fade-in">
      <div className="chatbot-header">
        <div className="bot-status">
          <span className="dot"></span>
          Assistant is Online
        </div>
        <h4>Interactive Health Support</h4>
      </div>

      <div className="chatbot-messages">
        {messages.map((m, i) => (
          <div key={i} className={`message-bubble ${m.role}`}>
            {m.content}
          </div>
        ))}
        {loading && (
          <div className="message-bubble assistant loading">
            <span className="typing-dot"></span>
            <span className="typing-dot"></span>
            <span className="typing-dot"></span>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <form className="chatbot-input" onSubmit={handleSend}>
        <input 
          type="text" 
          placeholder="Ask a follow-up question..." 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <button type="submit" disabled={!input.trim() || loading}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z" />
          </svg>
        </button>
      </form>
    </div>
  );
};

export default ChatBot;
