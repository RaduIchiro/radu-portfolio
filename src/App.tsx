import { About } from "./components/About";
import { SkillsMenu } from "./components/SkillsMenu";
import { Contact } from "./components/Contact";
import { Education } from "./components/Education";
import { Footer } from "./components/Footer";
import { GoldDust } from "./components/GoldDust";
import { Hand } from "./components/Hand";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { PrefsProvider } from "./hooks/usePrefs";
import { useSmoothScroll } from "./hooks/useSmoothScroll";

export function App() {
  useSmoothScroll();
  return (
    <PrefsProvider>
      <GoldDust />
      <Header />
      <main id="top">
        <Hero />
        <About />
        <Hand />
        <SkillsMenu />
        <Education />
        <Contact />
      </main>
      <Footer />
    </PrefsProvider>
  );
}
