import { About } from "./components/About";
import { Contents } from "./components/Contents";
import { Dock } from "./components/Dock";
import { Education } from "./components/Education";
import { Experience } from "./components/Experience";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { MenuBar } from "./components/MenuBar";
import { Skills } from "./components/Skills";
import { PrefsProvider } from "./hooks/usePrefs";
import { useSmoothScroll } from "./hooks/useSmoothScroll";

export function App() {
  useSmoothScroll();
  return (
    <PrefsProvider>
      <MenuBar />
      <main id="top">
        <Hero />
        <Contents />
        <About />
        <Experience />
        <Skills />
        <Education />
      </main>
      <Footer />
      <Dock />
    </PrefsProvider>
  );
}
