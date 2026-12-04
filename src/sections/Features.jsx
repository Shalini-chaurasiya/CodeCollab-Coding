import {
  Users, MessageSquare, Play, Cloud,
  ShieldCheck, Zap, GitBranch, History
} from "lucide-react";

import { features } from "../data/landingData";

const icons = {
  Users,
  MessageSquare,
  Play,
  Cloud,
  ShieldCheck,
  Zap,
  GitBranch,
  History,
};

function Features() {
  return (
    <section id="features" className="section-container">

      <div className="section-heading">
        <p className="section-tag">POWERFUL FEATURES</p>
        <h2 className="section-title">
          Everything You Need to <span className="gradient-text">Code Better</span>
        </h2>
        <p className="section-description">
          A complete collaborative environment designed to make
          development faster, easier and more enjoyable.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {features.map((feature) => {
          const Icon = icons[feature.icon];

          return (
            <div key={feature.title} className="glass-card feature-card group">
              <div className="icon-box group-hover:scale-110 transition">
                <Icon size={26} />
              </div>

              <h3 className="text-lg font-semibold mt-6 mb-3">
                {feature.title}
              </h3>

              <p className="text-gray-400 text-sm leading-7">
                {feature.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Features;