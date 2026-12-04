import { useCallback, useState } from "react";
import { Code2, Menu, X } from "lucide-react";
import Button from "./Button";
import AuthModal from "./AuthModal";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("signup");
  const [signupAvailable, setSignupAvailable] = useState(true);
  const [loggedInUser, setLoggedInUser] = useState(null);
  const closeAuth = useCallback(() => setAuthOpen(false), []);
  const handleSignupSuccess = useCallback(() => setSignupAvailable(false), []);
  const handleLoginSuccess = useCallback((user) => setLoggedInUser(user), []);

  const openAuth = (mode) => {
    setMenuOpen(false);
    setAuthMode(mode);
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
              <ProfileAvatar user={loggedInUser} />
            ) : (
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
            )}
          </div>

          {loggedInUser && (
            <ProfileAvatar user={loggedInUser} className="lg:hidden" />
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
            {!loggedInUser && (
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
        key={authMode}
        mode={authMode}
        isOpen={authOpen}
        onClose={closeAuth}
        onSignupSuccess={handleSignupSuccess}
        onLoginSuccess={handleLoginSuccess}
      />
    </>
  );
}

function ProfileAvatar({ user, className = "" }) {
  const initial = user.name?.trim().charAt(0).toUpperCase() || "?";

  return (
    <div
      role="img"
      aria-label={`Profile for ${user.name}`}
      title={user.name}
      className={`flex h-10 w-10 items-center justify-center rounded-full border border-violet-400/40 bg-violet-600/20 font-semibold text-violet-200 ${className}`}
    >
      {initial}
    </div>
  );
}

export default Navbar;