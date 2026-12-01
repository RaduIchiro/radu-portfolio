import { About } from "./components/About";
import { ChipPiles } from "./components/ChipPiles";
import { Contact } from "./components/Contact";
import { Education } from "./components/Education";
import { Footer } from "./components/Footer";
import { GoldDust } from "./components/GoldDust";
import { Hand } from "./components/Hand";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { PrefsProvider } from "./hooks/usePrefs";
import { useSectionScroll } from "./hooks/useSectionScroll";

export function App() {
  useSectionScroll();
  return (
    <PrefsProvider>
      <GoldDust />
      <Header />
      <main id="top">
        <Hero />
        <About />
        <Hand />
        <ChipPiles />
        <Education />
        <Contact />
      </main>
      <Footer />
    </PrefsProvider>
  );
}
