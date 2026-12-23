import SpaceCanvas from './components/SpaceCanvas';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Writing from './components/Writing';
import About from './components/About';
import Contact from './components/Contact';

export default function App() {
  return (
    <>
      <SpaceCanvas />
      <Nav />
      <main>
        <Hero />
        <Skills />
        <Projects />
        <Writing />
        <About />
        <Contact />
      </main>
      <footer className="site-footer">© 2026 Houdaifa Drahm</footer>
    </>
  );
}
