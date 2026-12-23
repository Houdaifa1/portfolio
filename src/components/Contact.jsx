const LINKS = [
  ['GitHub', 'https://github.com/Houdaifa1'],
  ['LinkedIn', 'https://www.linkedin.com/in/houdaifa-drahm'],
  ['+212 644 645 877', 'tel:+212644645877'],
];

export default function Contact() {
  return (
    <section id="contact" className="contact">
      <h2>Contact</h2>
      <a className="contact-email" href="mailto:houdaifadrahm@gmail.com">houdaifadrahm@gmail.com</a>
      <p>
        {LINKS.map(([name, href]) => <a key={name} href={href} rel={href.startsWith('https:') ? 'me' : undefined}>{name}</a>)}
      </p>
    </section>
  );
}
