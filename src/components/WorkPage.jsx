import { work } from '../data/work';

export default function WorkPage({ project }) {
  const { name, type, summary, tags, live, repo, guide, demo, film, image, size = [1280, 800], alt, sections, note, today } = project;

  return (
    <>
      <header className="work-header">
        <a href="/">Houdaifa Drahm</a>
        <nav aria-label="Main">
          <a href="/#projects">Projects</a>
          <a href="/#contact">Contact</a>
        </nav>
      </header>
      <main className="work-page">
        <p className="work-type">{type}</p>
        <h1>{name}</h1>
        <p className="work-summary">{summary}</p>
        <p className="work-actions">
          {live && <a className="button" href={live}>Visit {name}</a>}
          {demo && <a className="button" href={`/#${demo[0]}`}>{demo[1]}</a>}
          {repo && <a className="button is-quiet" href={repo}>Source code</a>}
        </p>
        {film ? (
          <video className="work-image" controls muted playsInline preload="none" poster={film.poster} width="1600" height="1000" aria-label={film.description}>
            <source src={`${film.file}.av1.mp4`} type='video/mp4; codecs="av01.0.09M.10"' />
            <source src={`${film.file}.hevc.mp4`} type='video/mp4; codecs="hvc1.2.4.L123.B0"' />
            <source src={`${film.file}.mp4`} type="video/mp4" />
          </video>
        ) : <img className="work-image" src={image} alt={alt} width={size[0]} height={size[1]} fetchpriority="high" />}
        {note && <p className="film-note">{note}</p>}
        {sections.map(([heading, text]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{text}</p>
          </section>
        ))}
        {today && (
          <section>
            <h2>{today}</h2>
            <img className="work-image" src={image} alt={alt} width={size[0]} height={size[1]} loading="lazy" />
          </section>
        )}
        <section>
          <h2>Built with</h2>
          <p>{tags.join(', ')}</p>
        </section>
        {guide && (
          <section>
            <h2>Read the guide</h2>
            <p><a href={guide[1]}>{guide[0]}</a></p>
          </section>
        )}
        <nav className="work-more" aria-labelledby="more-work">
          <h2 id="more-work">More work</h2>
          <ul>
            {work.filter(({ slug }) => slug !== project.slug).map(other => (
              <li key={other.slug}><a href={`/work/${other.slug}/`}>{other.name}</a></li>
            ))}
          </ul>
        </nav>
      </main>
      <footer className="work-footer">
        Built by <a href="/">Houdaifa Drahm</a>, backend and DevOps engineer.
      </footer>
    </>
  );
}
