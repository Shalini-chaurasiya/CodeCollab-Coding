import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, Code2, Menu, X } from "lucide-react";
import Button from "./Button";
import AuthModal from "./AuthModal";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const getResetTokenFromLocation = () =>
  new URLSearchParams(window.location.search).get("resetToken") || "";
const getOAuthCallbackFromLocation = () => {
  const callback = new URLSearchParams(window.location.hash.slice(1));
  return {
    code: callback.get("oauthCode") || "",
    error: callback.get("oauthError") || "",
  };
};
const getOAuthErrorMessage = (code) => {
  const messages = {
    google_not_configured: "Google sign-in is not configured on the backend.",
    github_not_configured: "GitHub sign-in is not configured on the backend.",
    linkedin_not_configured: "LinkedIn sign-in is not configured on the backend.",
    google_cancelled: "Google sign-in was cancelled.",
    github_cancelled: "GitHub sign-in was cancelled.",
    linkedin_cancelled: "LinkedIn sign-in was cancelled.",
    invalid_oauth_state: "The sign-in request expired. Please try again.",
    provider_not_supported: "That sign-in provider is not supported.",
  };
  return Object.hasOwn(messages, code)
    ? messages[code]
    : code
      ? "Social sign-in failed. Please try again."
      : "";
};

function Navbar() {
  const [oauthCallback] = useState(getOAuthCallbackFromLocation);
  const oauthExchangeStarted = useRef(false);
  const initialResetToken = getResetTokenFromLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(() =>
    Boolean(initialResetToken || oauthCallback.error),
  );
  const [authMode, setAuthMode] = useState(() =>
    initialResetToken || oauthCallback.code || oauthCallback.error
      ? "login"
      : "signup",
  );
  const [authInitialScreen, setAuthInitialScreen] = useState(() =>
    initialResetToken ? "reset-password" : "auth",
  );
  const [authResetToken, setAuthResetToken] = useState(initialResetToken);
  const [authInitialNotice, setAuthInitialNotice] = useState(() =>
    getOAuthErrorMessage(oauthCallback.error),
  );
  const [signupAvailable, setSignupAvailable] = useState(true);
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [isRestoringSession, setIsRestoringSession] = useState(true);
  const closeAuth = useCallback(() => setAuthOpen(false), []);
  const handleSignupSuccess = useCallback(() => setSignupAvailable(false), []);
  const handleLoginSuccess = useCallback((user) => setLoggedInUser(user), []);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("resetToken")) return;
    url.searchParams.delete("resetToken");
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
  }, []);

  useEffect(() => {
    if (!oauthCallback.code && !oauthCallback.error) return undefined;

    const url = new URL(window.location.href);
    url.hash = "";
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}`,
    );

    if (!oauthCallback.code) return undefined;
    if (oauthExchangeStarted.current) return undefined;
    oauthExchangeStarted.current = true;

    const exchangeOAuthCode = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/auth/oauth/exchange`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: oauthCallback.code }),
        });
        const data = await response.json();

        if (!response.ok || !data.token || !data.user) {
          throw new Error(data.message || "Unable to complete social sign-in.");
        }

        window.sessionStorage.setItem("token", data.token);
        setLoggedInUser(data.user);
        setAuthOpen(false);
      } catch (error) {
        console.error("Social sign-in could not be completed:", error);
        setAuthMode("login");
        setAuthInitialScreen("auth");
        setAuthInitialNotice(
          "Could not complete social sign-in. Please try again.",
        );
        setAuthOpen(true);
      } finally {
        setIsRestoringSession(false);
      }
    };

    exchangeOAuthCode();
  }, [oauthCallback]);

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        const token = window.sessionStorage.getItem("token");
        if (!token) return;

        const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 401) {
          window.sessionStorage.removeItem("token");
          return;
        }

        if (!response.ok) {
          throw new Error(`Session validation failed (${response.status}).`);
        }

        const data = await response.json();
        if (!data.user) {
          throw new Error("Session validation response did not contain a user.");
        }

        if (isMounted) setLoggedInUser(data.user);
      } catch (error) {
        console.error("Unable to restore the login session.", error);
      } finally {
        if (isMounted && !oauthCallback.code) setIsRestoringSession(false);
      }
    };

    restoreSession();
    return () => {
      isMounted = false;
    };
  }, [oauthCallback.code]);

  const handleLogout = useCallback(() => {
    try {
      window.sessionStorage.removeItem("token");
      setLoggedInUser(null);
      setMenuOpen(false);
    } catch (error) {
      console.error("Unable to clear the login session.", error);
    }
  }, []);

  const openAuth = (mode) => {
    setMenuOpen(false);
    setAuthMode(mode);
    setAuthInitialScreen("auth");
    setAuthResetToken("");
    setAuthInitialNotice("");
    setAuthOpen(true);
  };

  const links = [
    { name: "Features", href: "#features" },
    { name: "How it works", href: "#how-it-works" },
    { name: "Use Cases", href: "#use-cases" },
    { name: "Technologies", href: "#technologies" },
  ];

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-50 border-b border-white/10 bg-[#070816]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">

          <a href="#" className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-violet-600/20">
              <Code2 className="text-violet-400" size={25} />
            </div>
            <span className="text-xl font-bold">
              Code<span className="text-violet-400">Collab</span>
            </span>
          </a>

          <div className="hidden lg:flex items-center gap-8">
            {links.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-sm text-gray-400 hover:text-white transition"
              >
                {link.name}
              </a>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-5">
            {loggedInUser ? (
              <ProfileMenu user={loggedInUser} onLogout={handleLogout} />
            ) : !isRestoringSession ? (
              <>
                <button
                  type="button"
                  onClick={() => openAuth("login")}
                  className="text-sm text-gray-300 hover:text-white"
                >
                  Sign In
                </button>
                {signupAvailable && (
                  <Button onClick={() => openAuth("signup")} showArrow>
                    Sign Up
                  </Button>
                )}
              </>
            ) : null}
          </div>

          {loggedInUser && (
            <ProfileMenu
              user={loggedInUser}
              onLogout={handleLogout}
              className="lg:hidden"
            />
          )}

          <button
            className="lg:hidden text-white"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {menuOpen && (
          <div className="lg:hidden px-6 py-6 bg-[#0b0d20] border-t border-white/10 flex flex-col gap-6">
            {links.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-gray-300 hover:text-violet-400"
              >
                {link.name}
              </a>
            ))}
            {!loggedInUser && !isRestoringSession && (
              <>
                <button
                  type="button"
                  onClick={() => openAuth("login")}
                  className="text-left text-gray-300 hover:text-violet-400"
                >
                  Sign In
                </button>
                {signupAvailable && (
                  <Button onClick={() => openAuth("signup")}>Sign Up</Button>
                )}
              </>
            )}
          </div>
        )}
      </nav>

      <AuthModal
        key={`${authMode}-${authInitialScreen}-${authInitialNotice}`}
        mode={authMode}
        isOpen={authOpen}
        onClose={closeAuth}
        onSignupSuccess={handleSignupSuccess}
        onLoginSuccess={handleLoginSuccess}
        initialScreen={authInitialScreen}
        initialResetToken={authResetToken}
        initialNotice={authInitialNotice}
      />
    </>
  );
}

function ProfileMenu({ user, onLogout, className = "" }) {
  const [isOpen, setIsOpen] = useState(false);
  const initial = user.name?.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        aria-label={`Open ${user.name}'s account menu`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex items-center gap-2 rounded-full p-1 text-gray-300 transition hover:bg-white/10 hover:text-white"
      >
        <span
          aria-hidden="true"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-violet-400/40 bg-violet-600/20 font-semibold text-violet-200"
        >
          {initial}
        </span>
        <ChevronDown
          size={16}
          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 top-full z-[70] mt-2 w-48 overflow-hidden rounded-xl border border-white/10 bg-[#0b0d20] p-1.5 shadow-xl shadow-black/40"
        >
          <div className="border-b border-white/10 px-3 py-2">
            <p className="truncate text-sm font-medium text-white">{user.name}</p>
            <p className="truncate text-xs text-gray-400">{user.email}</p>
          </div>
          <a
            href="#profile"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm text-gray-300 transition hover:bg-white/10 hover:text-white"
          >
            Profile
          </a>
          <a
            href="#dashboard"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm text-gray-300 transition hover:bg-white/10 hover:text-white"
          >
            Dashboard
          </a>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              onLogout();
            }}
            className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
export default Navbar;