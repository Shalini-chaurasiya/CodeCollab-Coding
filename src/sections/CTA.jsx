import { ArrowRight, Code2, Sparkles } from "lucide-react";
import Button from "../components/Button";

function CTA() {
  return (
    <section className="px-6 py-24">
      <div className="max-w-6xl mx-auto relative overflow-hidden rounded-3xl border border-violet-500/30 bg-gradient-to-br from-violet-950/80 via-[#11132b] to-blue-950/60 p-10 md:p-20 text-center">

        <div className="absolute w-80 h-80 bg-violet-500/20 blur-[120px] top-0 left-1/4" />

        <div className="relative">
          <div className="flex items-center justify-center gap-2 text-violet-300 mb-7">
            <Sparkles size={19} />
            <span className="text-sm font-semibold">YOUR NEXT BIG IDEA STARTS HERE</span>
          </div>

          <Code2 size={45} className="mx-auto text-violet-400 mb-7" />

          <h2 className="text-4xl md:text-6xl font-bold leading-tight">
            Ready to Build
            <span className="block gradient-text mt-2">
              Something Amazing?
            </span>
          </h2>

          <p className="text-gray-400 max-w-xl mx-auto mt-7 leading-7">
            Bring your team together, share ideas and
            turn your code into something extraordinary.
          </p>

          <div className="mt-10">
            <Button href="/register" showArrow>
              Get Started for Free
            </Button>
          </div>

          <p className="text-xs text-gray-500 mt-6">
            Build together. Learn together. Grow together.
          </p>
        </div>
      </div>
    </section>
  );
}

export default CTA;