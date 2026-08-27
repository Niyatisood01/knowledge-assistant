"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      setMessage(
        "Please enter email and password."
      );
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response =
        await fetch(
          "http://127.0.0.1:8000/login",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              email,
              password,
            }),
          }
        );

      const data =
        await response.json();

      console.log(
        "Login response:",
        data
      );

      if (!response.ok) {
        throw new Error(
          data.detail ||
            `Login failed: ${response.status}`
        );
      }

      // Save JWT token
      localStorage.setItem(
        "token",
        data.access_token
      );

      console.log(
        "Token saved:",
        localStorage.getItem(
          "token"
        )
      );

      setMessage(
        "✅ Login successful!"
      );

      // Go back to main page
      setTimeout(() => {
        router.push("/");
      }, 500);

    } catch (error) {
      console.error(
        "Login error:",
        error
      );

      setMessage(
        error instanceof Error
          ? `❌ ${error.message}`
          : "❌ Login failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center p-6">

      <div className="bg-white rounded-lg shadow p-8 w-full max-w-md">

        <h1 className="text-3xl font-bold mb-6">
          Login
        </h1>

        {/* Email */}

        <label className="block mb-2 font-medium">
          Email
        </label>

        <input
          type="email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          placeholder="Enter your email"
          className="w-full border rounded p-3 mb-4"
        />

        {/* Password */}

        <label className="block mb-2 font-medium">
          Password
        </label>

        <input
          type="password"
          value={password}
          onChange={(e) =>
            setPassword(
              e.target.value
            )
          }
          placeholder="Enter your password"
          className="w-full border rounded p-3 mb-6"
        />

        {/* Login button */}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading
            ? "Logging in..."
            : "Login"}
        </button>

        {/* Message */}

        {message && (
          <p className="mt-4 text-center">
            {message}
          </p>
        )}

      </div>

    </main>
  );
}