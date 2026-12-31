import { Fragment } from 'react';
import { work } from '../data/work';

// `code` and [links](address) inside a sentence.
function Words({ children }) {
  return children.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return <a key={i} href={link[2]}>{link[1]}</a>;
    return part.length > 2 && part.startsWith('`') && part.endsWith('`') ? <code key={i}>{part.slice(1, -1)}</code> : <Fragment key={i}>{part}</Fragment>;
  });
}

function Block({ block, repo }) {
  if (typeof block === 'string') return <p><Words>{block}</Words></p>;
  const { code, file, note, table, steps, list } = block;
  if (code) {
    return (
      <figure>
        <pre tabIndex={0}><code>{code}</code></pre>
        {file && <figcaption><a href={`${repo}/blob/HEAD/${file}`}>{file}</a>{note && `, ${note}`}</figcaption>}
      </figure>
    );
  }
  if (table) {
    const [head, ...rows] = table;
    return (
      <div className="work-table" tabIndex={0} role="group" aria-label={head.join(', ')}>
        <table>
          <thead><tr>{head.map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
          <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}><Words>{cell}</Words></td>)}</tr>)}</tbody>
        </table>
      </div>
    );
  }
  const List = steps ? 'ol' : 'ul';
  return <List>{(steps ?? list).map(item => <li key={item}><Words>{item}</Words></li>)}</List>;
}

export default function WorkPage({ project, demoHtml }) {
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
        {demo && (
          <div className="work-demo">
            <h2>{demo.title}</h2>
            <div data-demo={demo.load} style={{ '--wide': `${demo.room[0]}px`, '--tall': `${demo.room[1]}px` }} dangerouslySetInnerHTML={{ __html: demoHtml }} />
          </div>
        )}
        {(live || repo) && <p className="work-actions">
          {live && <a className="button" href={live}>Visit {name}</a>}
          {repo && <a className={live ? 'button is-quiet' : 'button'} href={repo}>Source code</a>}
        </p>}
        {film && (
          <video className="work-image" controls muted playsInline preload="none" poster={film.poster} width="1600" height="1000" aria-label={film.description}>
            <source src={`${film.file}.av1.mp4`} type='video/mp4; codecs="av01.0.09M.10"' />
            <source src={`${film.file}.hevc.mp4`} type='video/mp4; codecs="hvc1.2.4.L123.B0"' />
            <source src={`${film.file}.mp4`} type="video/mp4" />
          </video>
        )}
        {!film && !demo && <img className="work-image" src={image} alt={alt} width={size[0]} height={size[1]} fetchpriority="high" />}
        {note && <p className="film-note">{note}</p>}
        {sections.map(([heading, blocks]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            {[blocks].flat().map((block, i) => <Block key={i} block={block} repo={repo} />)}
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
