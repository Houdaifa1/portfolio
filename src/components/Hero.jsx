export default function Hero() {
  return (
    <section id="top" className="hero">
      <img className="hero-portrait" src="/portrait.webp" alt="Houdaifa Drahm" width="480" height="480" fetchpriority="high" />
      <h1>Houdaifa <span>Drahm</span></h1>
      <p>Backend and DevOps engineer</p>
      <div className="hero-actions">
        <a className="button" href="#projects">See the projects</a>
        <a className="button is-quiet" href="/Houdaifa_Drahm_CV.pdf" target="_blank" rel="noopener">Read my CV</a>
      </div>
    </section>
  );
}
