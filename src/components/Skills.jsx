const SKILLS = [
  ['Languages', 'C, C++, JavaScript (ES2022+), TypeScript, Python, Bash'],
  ['Backend', 'Node.js, NestJS, REST APIs, WebSockets, Socket.io, JWT, HTTP/1.1'],
  ['Infrastructure', 'Docker, Docker Compose, Kubernetes, GitHub Actions, CI/CD, DigitalOcean, Nginx with TLS'],
  ['Systems', 'POSIX threads, mutexes, semaphores, signals, poll(), select(), epoll, GDB'],
  ['Networks', 'TCP and UDP sockets, IPv4 routing, subnetting, CIDR'],
  ['Graphics', 'Raycasting, MinilibX, OpenGL, 3D math, sprites, game loops'],
  ['Databases', 'PostgreSQL, MariaDB'],
  ['Spoken', 'Arabic (native), English and French (professional)'],
];

export default function Skills() {
  return (
    <section id="skills" className="block skills">
      <h2>Skills</h2>
      <dl>
        {SKILLS.map(([name, list]) => <div key={name}><dt>{name}</dt><dd>{list}</dd></div>)}
      </dl>
    </section>
  );
}
