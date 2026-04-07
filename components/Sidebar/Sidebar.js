"use client";

// components/Sidebar/Sidebar.js
// Chat Sidebar — conversation history, new chat button, user info

import { useAuth } from "@/context/AuthContext";
import { signOutUser } from "@/lib/auth";
import styles from "./Sidebar.module.css";

export default function Sidebar({
  conversations = [],
  activeConversationId,
  onSelectConversation,
  onNewChat,
  overrideCredits,
}) {
  const { user, userData } = useAuth();

  return (
    <aside className={styles.sidebar}>
      {/* Brand */}
      <div className={styles.brand}>
        <span className={styles.logo}>⚡</span>
        <h1 className={styles.title}>TaxBodh.ai</h1>
      </div>

      {/* New Chat Button */}
      <button className={styles.newChatBtn} onClick={onNewChat}>
        <span>+</span> New Chat
      </button>

      {/* Conversation List */}
      <nav className={styles.conversationList}>
        <p className={styles.sectionLabel}>Recent</p>
        {conversations.length === 0 && (
          <p className={styles.emptyState}>No conversations yet</p>
        )}
        {conversations.map((conv) => (
          <button
            key={conv.id}
            className={`${styles.conversationItem} ${
              conv.id === activeConversationId ? styles.active : ""
            }`}
            onClick={() => onSelectConversation(conv.id)}
          >
            <span className={styles.convIcon}>💬</span>
            <span className={styles.convTitle}>{conv.title || "Untitled"}</span>
          </button>
        ))}
      </nav>

      {/* User Footer */}
      {user && (
        <div className={styles.userFooter}>
          <img
            src={user.photoURL || "/default-avatar.png"}
            alt="Avatar"
            className={styles.avatar}
          />
          <div className={styles.userInfo}>
            <p className={styles.userName}>{user.displayName}</p>
            <p className={styles.credits}>
              ✨ {overrideCredits ?? userData?.credits ?? "—"} credits
            </p>
          </div>
          <button
            className={styles.signOutBtn}
            onClick={signOutUser}
            title="Sign out"
          >
            ↗
          </button>
        </div>
      )}
    </aside>
  );
}
