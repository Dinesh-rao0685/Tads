import React from "react";
import Navbar from "../../components/landlogComponents/navbar.jsx";
import HeroSection from "../../components/landlogComponents/heroSection.jsx";
import CalculatorSection from "../../components/landlogComponents/CalculatorSection.jsx";
import ServicesSection from "../../components/landlogComponents/services.jsx";
import Footer from "../../components/landlogComponents/footer.jsx";

const Landing = () => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar component */}
      <Navbar />

      <main className="flex-1">
        {/* Hero section */}
        <HeroSection />

        {/* Calculator section */}
        <CalculatorSection />

        {/* Services section */}
        <ServicesSection />
      </main>

      {/* Footer section */}
      <Footer />
    </div>
  );
};

export default Landing;
