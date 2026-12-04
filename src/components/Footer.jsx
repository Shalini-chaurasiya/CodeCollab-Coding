import { Code2 } from "lucide-react";

function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#070816]">
      <div className="section-container py-10 flex flex-col sm:flex-row items-center justify-between gap-5">
        <a href="#" className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-violet-600/20">
            <Code2 className="text-violet-400" size={23} />
          </div>
          <span className="text-lg font-bold">
            Code<span className="text-violet-400">Collab</span>
          </span>
        </a>

        <p className="text-sm text-gray-500">
          © {new Date().getFullYear()} CodeCollab. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;