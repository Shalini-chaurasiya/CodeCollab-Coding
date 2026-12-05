import { useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

function AuthModal({
  mode,
  isOpen,
  onClose,
  onSignupSuccess,
  onLoginSuccess,
  initialScreen = "auth",
  initialResetToken = "",
  initialNotice = "",
}) {
  const isSignup = mode === "signup";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [resetForm, setResetForm] = useState({
    email: "",
    token: initialResetToken,
    password: "",
    confirmPassword: "",
  });
  const [screen, setScreen] = useState(initialScreen);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(initialNotice);
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccessful, setIsSuccessful] = useState(false);

  const handleClose = useCallback(() => {
    if (isSubmitting) return;
    setForm({ name: "", email: "", password: "" });
    setResetForm({ email: "", token: "", password: "", confirmPassword: "" });
    setScreen("auth");
    setError("");
    setNotice("");
    setSuccessMessage("");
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

  const handleResetChange = (event) => {
    setResetForm({ ...resetForm, [event.target.name]: event.target.value });
  };

  const showAuthScreen = () => {
    setScreen("auth");
    setError("");
    setNotice("");
    setSuccessMessage("");
  };

  const handleForgotPassword = async (event) => {
    event.preventDefault();
    setNotice("");
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetForm.email }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to request a password reset.");
        return;
      }

      setNotice(
        data.message ||
          "If an account exists for this email, reset instructions will be sent.",
      );
    } catch {
      setError("Could not connect to the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setSuccessMessage("");

    if (resetForm.password !== resetForm.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: resetForm.token,
          password: resetForm.password,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to reset your password.");
        return;
      }

      setForm({ name: "", email: resetForm.email || form.email, password: "" });
      setScreen("auth");
      setSuccessMessage(
        data.message || "Password reset successful. You can now sign in.",
      );
    } catch {
      setError("Could not connect to the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSocialSignIn = (provider) => {
    window.location.assign(
      `${API_BASE_URL}/api/auth/oauth/${provider.toLowerCase()}`,
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setSuccessMessage("");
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
        ) : screen === "forgot-password" ? (
          <>
            <h2 id="auth-title" className="text-2xl font-bold">
              Forgot password?
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              Enter your email address to start resetting your password.
            </p>

            <form onSubmit={handleForgotPassword} className="mt-6 space-y-4">
              <div>
                <label htmlFor="reset-email" className="mb-2 block text-sm text-gray-300">
                  Email
                </label>
                <input
                  id="reset-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={resetForm.email}
                  onChange={handleResetChange}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-violet-500"
                  placeholder="you@example.com"
                />
              </div>

              {notice && (
                <p role="status" className="text-sm text-amber-300">
                  {notice}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3 font-semibold transition hover:from-violet-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Sending..." : "Send reset instructions"}
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setScreen("reset-password");
                setNotice("");
              }}
              className="mt-4 text-sm text-violet-300 transition hover:text-violet-200"
            >
              Already have a reset token? Reset password
            </button>
            <p className="mt-4">
              <button
                type="button"
                onClick={showAuthScreen}
                className="text-sm text-gray-400 transition hover:text-white"
              >
                Back to sign in
              </button>
            </p>
          </>
        ) : screen === "reset-password" ? (
          <>
            <h2 id="auth-title" className="text-2xl font-bold">
              Reset your password
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              Enter the reset token from your email and choose a new password.
            </p>

            <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
              <div>
                <label htmlFor="reset-token" className="mb-2 block text-sm text-gray-300">
                  Reset token
                </label>
                <input
                  id="reset-token"
                  name="token"
                  type="text"
                  required
                  value={resetForm.token}
                  onChange={handleResetChange}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-violet-500"
                  placeholder="Paste your reset token"
                />
              </div>

              <div>
                <label htmlFor="reset-new-password" className="mb-2 block text-sm text-gray-300">
                  New password
                </label>
                <input
                  id="reset-new-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  value={resetForm.password}
                  onChange={handleResetChange}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-violet-500"
                  placeholder="At least 6 characters"
                />
              </div>

              <div>
                <label htmlFor="reset-confirm-password" className="mb-2 block text-sm text-gray-300">
                  Confirm new password
                </label>
                <input
                  id="reset-confirm-password"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  value={resetForm.confirmPassword}
                  onChange={handleResetChange}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-violet-500"
                  placeholder="Enter your new password again"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-red-400">
                  {error}
                </p>
              )}
              {notice && (
                <p role="status" className="text-sm text-amber-300">
                  {notice}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3 font-semibold transition hover:from-violet-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Resetting..." : "Reset password"}
              </button>
            </form>

            <button
              type="button"
              onClick={showAuthScreen}
              className="mt-4 text-sm text-gray-400 transition hover:text-white"
            >
              Back to sign in
            </button>
          </>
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

            <div className="mt-6 grid grid-cols-3 gap-3">
              <SocialButton
                label="Google"
                onClick={() => handleSocialSignIn("Google")}
              >
                <GoogleIcon />
              </SocialButton>
              <SocialButton
                label="GitHub"
                onClick={() => handleSocialSignIn("GitHub")}
              >
                <GitHubIcon />
              </SocialButton>
              <SocialButton
                label="LinkedIn"
                onClick={() => handleSocialSignIn("LinkedIn")}
              >
                <LinkedInIcon />
              </SocialButton>
            </div>

            {notice && (
              <p role="status" className="mt-4 text-sm text-amber-300">
                {notice}
              </p>
            )}

            <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-gray-500">
              <span className="h-px flex-1 bg-white/10" />
              <span>or continue with email</span>
              <span className="h-px flex-1 bg-white/10" />
            </div>

            {successMessage && (
              <p role="status" className="mb-4 text-sm text-green-300">
                {successMessage}
              </p>
            )}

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

              {!isSignup && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setResetForm({
                        email: form.email,
                        token: "",
                        password: "",
                        confirmPassword: "",
                      });
                      setScreen("forgot-password");
                      setError("");
                      setNotice("");
                    }}
                    className="text-sm text-violet-300 transition hover:text-violet-200"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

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

function SocialButton({ children, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Continue with ${label}`}
      className="flex min-w-0 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-gray-200 transition hover:border-violet-400/50 hover:bg-white/10"
    >
      {children}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.72-.06-1.42-.18-2.1H12v3.97h5.38a4.6 4.6 0 0 1-2 3.02l3.23 2.5c1.89-1.74 2.99-4.31 2.99-7.39Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.97-.9 6.62-2.38l-3.23-2.5c-.9.6-2.05.95-3.39.95-2.6 0-4.8-1.75-5.59-4.1l-3.34 2.58A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.41 13.97a6.03 6.03 0 0 1 0-3.94L3.07 7.45a10 10 0 0 0 0 9.1l3.34-2.58Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.93c1.47 0 2.8.5 3.84 1.5l2.88-2.88C16.97 2.9 14.7 2 12 2a10 10 0 0 0-8.93 5.45l3.34 2.58C7.2 7.68 9.4 5.93 12 5.93Z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 fill-white"
    >
      <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.14.68-3.8-1.33-3.8-1.33-.5-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 1.72 2.62 1.22 3.26.93.1-.73.39-1.22.71-1.5-2.5-.29-5.13-1.25-5.13-5.57 0-1.23.44-2.23 1.16-3.02-.12-.29-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.15a10.8 10.8 0 0 1 5.64 0c2.15-1.45 3.1-1.15 3.1-1.15.62 1.55.23 2.69.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.33-2.63 5.28-5.14 5.56.4.35.76 1.03.76 2.08v3.1c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
      <rect width="24" height="24" rx="4" fill="#0A66C2" />
      <path
        fill="#fff"
        d="M7.1 9.2H4.4v10.1h2.7V9.2ZM5.75 4.7a1.57 1.57 0 1 0 0 3.14 1.57 1.57 0 0 0 0-3.14ZM19.6 13.5c0-3.05-1.63-4.47-3.8-4.47a3.28 3.28 0 0 0-2.96 1.63V9.2h-2.7v10.1h2.7v-5c0-1.32.25-2.6 1.9-2.6 1.63 0 1.65 1.52 1.65 2.69v4.91h2.7l.51-5.8Z"
      />
    </svg>
  );
}

export default AuthModal;
