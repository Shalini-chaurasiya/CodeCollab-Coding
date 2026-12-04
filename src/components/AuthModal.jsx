import { useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function AuthModal({
  mode,
  isOpen,
  onClose,
  onSignupSuccess,
  onLoginSuccess,
}) {
  const isSignup = mode === "signup";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccessful, setIsSuccessful] = useState(false);

  const handleClose = useCallback(() => {
    if (isSubmitting) return;
    setForm({ name: "", email: "", password: "" });
    setError("");
    setIsSuccessful(false);
    onClose();
  }, [isSubmitting, onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") handleClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(
        `${API_BASE_URL.replace(/\/$/, "")}/api/auth/${mode}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isSignup
              ? form
              : { email: form.email, password: form.password },
          ),
        },
      );
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || `Unable to ${mode === "login" ? "sign in" : "sign up"}.`);
        return;
      }

      if (isSignup) {
        onSignupSuccess();
      } else if (data.token && data.user) {
        try {
          window.sessionStorage.setItem("token", data.token);
        } catch {
          setError("Signed in, but this browser could not save your session.");
          return;
        }
        onLoginSuccess(data.user);
      } else {
        setError("The server returned an incomplete sign-in response.");
        return;
      }

      setIsSuccessful(true);
    } catch {
      setError("Could not connect to the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#0b0d20] p-7 shadow-2xl shadow-violet-950/40"
      >
        <button
          type="button"
          onClick={handleClose}
          disabled={isSubmitting}
          aria-label="Close authentication dialog"
          className="absolute right-4 top-4 rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
        >
          <X size={20} />
        </button>

        {isSuccessful ? (
          <div className="py-5 text-center">
            <h2 id="auth-title" className="text-2xl font-bold">
              {isSignup ? "Account created" : "Signed in"}
            </h2>
            <p className="mt-3 text-gray-400">
              {isSignup
                ? "Your account is ready. You can now sign in."
                : "You are signed in successfully."}
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-7 w-full rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3 font-semibold transition hover:from-violet-500 hover:to-blue-500"
            >
              Continue
            </button>
          </div>
        ) : (
          <>
            <h2 id="auth-title" className="text-2xl font-bold">
              {isSignup ? "Create your account" : "Welcome back"}
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              {isSignup
                ? "Sign up to start collaborating on code."
                : "Sign in to continue to CodeCollab."}
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {isSignup && (
                <div>
                  <label htmlFor="auth-name" className="mb-2 block text-sm text-gray-300">
                    Name
                  </label>
                  <input
                    id="auth-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-violet-500"
                    placeholder="Your name"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="mb-2 block text-sm text-gray-300">
                  Email
                </label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-violet-500"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="mb-2 block text-sm text-gray-300">
                  Password
                </label>
                <input
                  id="auth-password"
                  name="password"
                  type="password"
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  minLength={isSignup ? 6 : undefined}
                  required
                  value={form.password}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-violet-500"
                  placeholder={isSignup ? "At least 6 characters" : "Your password"}
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3 font-semibold transition hover:from-violet-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting
                  ? isSignup ? "Creating account..." : "Signing in..."
                  : isSignup ? "Create account" : "Sign In"}
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

export default AuthModal;
