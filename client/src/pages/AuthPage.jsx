import { useState } from "react";
import { Link } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import api, { getErrorMessage } from "../api";
import { useAuth } from "../context/AuthContext";

const inputClass =
  "w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 outline-none focus:border-neutral-500";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { saveSession } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const authenticate = async (endpoint, payload) => {
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post(endpoint, payload);
      saveSession(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isRegister) {
      authenticate("/auth/register", form);
    } else {
      authenticate("/auth/login", { email: form.email, password: form.password });
    }
  };

  return (
    <div className="flex h-full items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-5">
        <h1 className="text-center text-3xl font-semibold">Nexora</h1>
        <p className="text-center text-neutral-400">
          {isRegister ? "Create your account" : "Welcome back"}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          {isRegister && (
            <input
              name="name"
              placeholder="Name"
              value={form.name}
              onChange={handleChange}
              maxLength={60}
              required
              className={inputClass}
            />
          )}
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            className={inputClass}
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            minLength={6}
            maxLength={72}
            required
            className={inputClass}
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-white py-2 font-medium text-black disabled:opacity-50"
          >
            {submitting ? "Please wait…" : isRegister ? "Sign up" : "Log in"}
          </button>
        </form>

        <div className="flex items-center gap-3 text-xs text-neutral-500">
          <div className="h-px flex-1 bg-neutral-800" />
          or
          <div className="h-px flex-1 bg-neutral-800" />
        </div>

        <div className="flex justify-center">
          <GoogleLogin
            theme="filled_black"
            onSuccess={(res) => authenticate("/auth/google", { credential: res.credential })}
            onError={() => setError("Google sign-in failed")}
          />
        </div>

        <p className="text-center text-sm text-neutral-400">
          {isRegister ? "Already have an account?" : "New to Nexora?"}{" "}
          <Link to={isRegister ? "/login" : "/register"} className="text-white underline">
            {isRegister ? "Log in" : "Sign up"}
          </Link>
        </p>
      </div>
    </div>
  );
}
