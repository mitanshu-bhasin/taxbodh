"use client";

// components/MessageBubble/MessageBubble.js
// Individual chat message bubble

import styles from "./MessageBubble.module.css";

export default function MessageBubble({ message }) {
  const { role, content, timestamp } = message;
  const isUser = role === "user";

  return (
    <div
      className={`${styles.bubble} ${isUser ? styles.user : styles.assistant}`}
    >
      {!isUser && <span className={styles.roleIcon}>⚡</span>}
      <div className={styles.content}>
        <p className={styles.text}>{content}</p>
        {timestamp && (
          <span className={styles.timestamp}>
            {new Date(timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        )}
      </div>
    </div>
  );
}
