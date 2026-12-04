import { ArrowRight } from "lucide-react";

function Button({
  children,
  href = "#",
  variant = "primary",
  showArrow = false,
}) {
  const styles = {
    primary: "bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 shadow-lg shadow-violet-900/20",
    secondary: "border border-white/15 bg-white/5 hover:bg-white/10",
  };

  return (
    <a
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold transition-all duration-300 hover:-translate-y-1 ${styles[variant]}`}
    >
      {children}
      {showArrow && <ArrowRight size={18} />}
    </a>
  );
}

export default Button;