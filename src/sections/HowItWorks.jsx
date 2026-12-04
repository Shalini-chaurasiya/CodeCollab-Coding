import { UserPlus, DoorOpen, Code2, ArrowRight } from "lucide-react";
import { steps } from "../data/landingData";

const icons = [UserPlus, DoorOpen, Code2];

function HowItWorks() {
  return (
    <section id="how-it-works" className="section-container">

      <div className="section-heading">
        <p className="section-tag">SIMPLE WORKFLOW</p>
        <h2 className="section-title">
          Start Coding in <span className="gradient-text">Three Steps</span>
        </h2>
        <p className="section-description">
          Getting your team together has never been easier.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-7">
        {steps.map((step, index) => {
          const Icon = icons[index];

          return (
            <div key={step.number} className="glass-card p-8 rounded-2xl text-center relative">
              <span className="text-violet-400 font-bold tracking-widest text-sm">
                STEP {step.number}
              </span>

              <div className="w-16 h-16 mx-auto mt-6 rounded-2xl bg-violet-500/15 flex items-center justify-center text-violet-400">
                <Icon size={30} />
              </div>

              <h3 className="text-xl font-semibold mt-7">
                {step.title}
              </h3>

              <p className="text-gray-400 text-sm leading-7 mt-4">
                {step.description}
              </p>

              {index !== 2 && (
                <ArrowRight className="hidden md:block absolute -right-6 top-1/2 text-violet-400" />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default HowItWorks;