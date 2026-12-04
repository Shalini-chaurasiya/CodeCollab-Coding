import { useState } from "react";
import { Code2, Menu, X, ChevronDown } from "lucide-react";
import Button from "./Button";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { name: "Features", href: "#features" },
    { name: "How it works", href: "#how-it-works" },
    { name: "Use Cases", href: "#use-cases" },
    { name: "Technologies", href: "#technologies" },
  ];

  return (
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
          <a href="/login" className="text-sm text-gray-300 hover:text-white">
            Sign In
          </a>
          <Button href="/register" showArrow>
            Get Started
          </Button>
        </div>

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
          <a href="/login">Sign In</a>
          <Button href="/register">Get Started</Button>
        </div>
      )}
    </nav>
  );
}

export default Navbar;