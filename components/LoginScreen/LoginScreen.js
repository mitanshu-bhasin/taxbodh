"use client";

// components/LoginScreen/LoginScreen.js
// Landing / Login page for unauthenticated users

import { signInWithGoogle } from "@/lib/auth";
import { useState } from "react";
import styles from "./LoginScreen.module.css";

export default function LoginScreen() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError("Sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.loginScreen}>
      {/* Background Effects */}
      <div className={styles.bgOrb1}></div>
      <div className={styles.bgOrb2}></div>
      <div className={styles.bgGrid}></div>

      <div className={styles.card}>
        <div className={styles.logoSection}>
          <span className={styles.logoEmoji}>⚡</span>
          <h1 className={styles.appName}>TaxBodh.ai</h1>
          <p className={styles.tagline}>
            AI-powered Indian Tax Intelligence
          </p>
        </div>

        <div className={styles.features}>
          <div className={styles.featureItem}>
            <span>📜</span>
            <span>Built on Income Tax Act 2025</span>
          </div>
          <div className={styles.featureItem}>
            <span>🤖</span>
            <span>Instant AI tax consultations</span>
          </div>
          <div className={styles.featureItem}>
            <span>✨</span>
            <span>100 free credits on signup</span>
          </div>
        </div>

        <button
          className={styles.googleBtn}
          onClick={handleGoogleLogin}
          disabled={loading}
        >
          {loading ? (
            <span className={styles.spinner}></span>
          ) : (
            <>
              <svg className={styles.googleIcon} viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Continue with Google
            </>
          )}
        </button>

        {error && <p className={styles.errorMsg}>{error}</p>}

        <p className={styles.terms}>
          By signing in, you agree to our Terms of Service
        </p>
      </div>
    </div>
  );
}
