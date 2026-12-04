import { ArrowRight, Play, Users, Zap, Globe } from "lucide-react";
import { motion } from "framer-motion";
import Button from "../components/Button";

function Hero() {
  return (
    <section className="relative pt-28 pb-16 px-6 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24 overflow-hidden">

      <div className="absolute top-20 left-1/4 w-96 h-96 bg-violet-600/20 blur-[150px] rounded-full" />
      <div className="absolute top-40 right-0 w-96 h-96 bg-blue-600/15 blur-[150px] rounded-full" />

      <div className="max-w-7xl mx-auto relative grid lg:grid-cols-2 gap-16 items-center">

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="inline-flex items-center gap-2 border border-violet-500/30 bg-violet-500/10 rounded-full px-4 py-2 text-sm text-violet-300 mb-8">
            <Zap size={15} />
            The future of collaborative coding
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight">
            Code Together.
            <span className="block gradient-text mt-2">
              Build Better.
            </span>
          </h1>

          <p className="mt-8 text-gray-400 text-lg leading-8 max-w-xl">
            A powerful real-time collaborative coding platform.
            Write code, share ideas, solve problems and build
            amazing projects together from anywhere.
          </p>

          <div className="flex flex-wrap gap-4 mt-9">
            <Button href="/register" showArrow>
              Start Coding Free
            </Button>

            <Button href="#editor-preview" variant="secondary">
              <Play size={17} />
              Watch Demo
            </Button>
          </div>

          <div className="flex flex-wrap gap-7 mt-12 text-sm text-gray-400">
            <span className="flex gap-2 items-center">
              <Users size={17} className="text-green-400" />
              Real-time Collaboration
            </span>
            <span className="flex gap-2 items-center">
              <Zap size={17} className="text-yellow-400" />
              Instant Sync
            </span>
            <span className="flex gap-2 items-center">
              <Globe size={17} className="text-blue-400" />
              Anywhere Access
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="relative"
        >
          <div className="absolute inset-0 bg-violet-600/20 blur-[100px]" />

          <div className="relative glass-card p-3 rounded-2xl shadow-2xl shadow-violet-950/30">
            <div className="flex items-center justify-between px-3 py-3 border-b border-white/10">
              <div className="flex gap-2">
                <span className="w-3 h-3 rounded-full bg-red-400" />
                <span className="w-3 h-3 rounded-full bg-yellow-400" />
                <span className="w-3 h-3 rounded-full bg-green-400" />
              </div>

              <span className="text-xs text-green-400">● 4 online</span>
            </div>

            <div className="grid grid-cols-4 min-h-[330px]">
              <div className="col-span-1 border-r border-white/10 p-3">
                <p className="text-[10px] text-gray-500 mb-5">EXPLORER</p>
                {["src", "main.js", "App.jsx", "utils.js", "index.html"].map((file) => (
                  <p key={file} className="text-[11px] text-gray-400 py-2">
                    {file === "src" ? "📁 " : "📄 "}{file}
                  </p>
                ))}
              </div>

              <div className="col-span-3 p-4 overflow-hidden">
                <p className="text-xs text-gray-400 mb-5">main.js</p>

                <pre className="text-[11px] sm:text-sm leading-7 text-blue-300 overflow-hidden">
{`const welcome = () => {
  console.log("Hello Team!");

  const team = [
    "Alice",
    "Bob",
    "Charlie"
  ];

  return team.map(user => {
    return "Happy Coding " + user;
  });
};

welcome();`}
                </pre>

                <div className="flex flex-wrap gap-2 mt-5">
                  <span className="text-[10px] bg-violet-500/20 text-violet-300 px-2 py-1 rounded">
                    Alice editing
                  </span>
                  <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-1 rounded">
                    Bob online
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 p-3 flex justify-between text-[10px] text-gray-500">
              <span>TERMINAL · OUTPUT · PROBLEMS</span>
              <span>JavaScript</span>
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  );
}

export default Hero;