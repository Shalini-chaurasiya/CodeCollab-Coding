import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import Hero from "../sections/Hero";
import EditorPreview from "../sections/EditorPreview";
import Features from "../sections/Features";
import HowItWorks from "../sections/HowItWorks";
import UseCases from "../sections/UseCases";
import TechStack from "../sections/TechStack";
import CTA from "../sections/CTA";

function LandingPage() {
  return (
    <div className="min-h-screen bg-[#070816] text-white">
      <Navbar />

      <main>
        <Hero />
        <EditorPreview />
        <Features />
        <HowItWorks />
        <UseCases />
        <TechStack />
        <CTA />
      </main>

      <Footer />
    </div>
  );
}

export default LandingPage;