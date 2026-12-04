import {
  GraduationCap,
  BriefcaseBusiness,
  Code2,
  Trophy,
} from "lucide-react";

import { useCases } from "../data/landingData";

const icons = {
  GraduationCap,
  BriefcaseBusiness,
  Github: Code2,
  Trophy,
};

function UseCases() {
  return (
    <section id="use-cases" className="section-container">

      <div className="section-heading">
        <p className="section-tag">WHO IS IT FOR?</p>
        <h2 className="section-title">
          Made for <span className="gradient-text">Every Developer</span>
        </h2>
        <p className="section-description">
          Whether you're learning, building or collaborating,
          CodeCollab brings everyone together.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {useCases.map((item) => {
          const Icon = icons[item.icon];

          return (
            <div key={item.title} className="glass-card feature-card">
              <Icon size={34} className="text-violet-400 mb-6" />

              <h3 className="font-semibold text-lg">{item.title}</h3>

              <p className="text-sm text-gray-400 mt-4 leading-7">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default UseCases;