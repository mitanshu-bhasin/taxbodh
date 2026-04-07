"use client";

// components/ChatArea/ChatArea.js
// Main chat area — message display + input

import { useState, useRef, useEffect } from "react";
import MessageBubble from "@/components/MessageBubble/MessageBubble";
import styles from "./ChatArea.module.css";

export default function ChatArea({ messages = [], onSendMessage, isLoading }) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSendMessage(trimmed);
    setInput("");
  };

  return (
    <div className={styles.chatArea}>
      {/* Messages Container */}
      <div className={styles.messagesContainer}>
        {messages.length === 0 && (
          <div className={styles.welcomeState}>
            <div className={styles.welcomeIcon}>⚡</div>
            <h2 className={styles.welcomeTitle}>Welcome to TaxBodh.ai</h2>
            <p className={styles.welcomeSubtitle}>
              Your AI-powered assistant for Indian tax queries. <br />
              Ask me anything about income tax, GST, deductions, and more.
            </p>
            <div className={styles.promptSuggestions}>
              <button className={styles.suggestionChip}>
                📋 What are the tax slabs for FY 2025-26?
              </button>
              <button className={styles.suggestionChip}>
                🏠 How to claim HRA exemption?
              </button>
              <button className={styles.suggestionChip}>
                💰 Explain Section 80C deductions
              </button>
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <MessageBubble key={idx} message={msg} />
        ))}

        {isLoading && (
          <div className={styles.typingIndicator}>
            <span></span>
            <span></span>
            <span></span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form className={styles.inputArea} onSubmit={handleSubmit}>
        <div className={styles.inputWrapper}>
          <input
            type="text"
            className={styles.chatInput}
            placeholder="Ask about Indian tax laws..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
          />
          <button
            type="submit"
            className={styles.sendBtn}
            disabled={!input.trim() || isLoading}
          >
            ➤
          </button>
        </div>
        <p className={styles.disclaimer}>
          TaxBodh.ai provides information based on the Income Tax Act. Always
          consult a CA for professional advice.
        </p>
      </form>
    </div>
  );
}
