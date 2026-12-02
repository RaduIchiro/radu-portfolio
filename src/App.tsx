import { About } from "./components/About";
import { Contact } from "./components/Contact";
import { Dock } from "./components/Dock";
import { Education } from "./components/Education";
import { Experience } from "./components/Experience";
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
        <About />
        <Experience />
        <Skills />
        <Education />
        <Contact />
      </main>
      <Dock />
    </PrefsProvider>
  );
}
