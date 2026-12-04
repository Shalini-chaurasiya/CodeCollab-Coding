import {
  Code2,
  Server,
  Database,
  Radio,
  Layers,
  ShieldCheck,
} from "lucide-react";

import { technologies } from "../data/landingData";

const icons = {
  Code2,
  Server,
  Database,
  Radio,
  Layers,
  ShieldCheck,
};

function TechStack() {
  return (
    <section id="technologies" className="section-container">

      <div className="section-heading">
        <p className="section-tag">OUR TECHNOLOGY</p>
        <h2 className="section-title">
          Powered by <span className="gradient-text">Modern Technology</span>
        </h2>
        <p className="section-description">
          Built with powerful technologies for a smooth,
          scalable and reliable coding experience.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-5">
        {technologies.map((tech) => {
          const Icon = icons[tech.icon];

          return (
            <div key={tech.name} className="glass-card w-40 p-7 text-center hover:-translate-y-2 transition duration-300">
              <Icon size={35} className="mx-auto text-violet-400" />
              <h3 className="font-semibold mt-5">{tech.name}</h3>
              <p className="text-xs text-gray-500 mt-2">{tech.category}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default TechStack;