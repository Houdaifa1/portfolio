const guides = [
  {
    title: 'Building an HTTP Server in C++ with Nonblocking I/O and epoll',
    summary: 'One HTTP request, followed from the TCP socket to the CGI script. With a comparison of epoll on Linux and kqueue on macOS.',
    links: [
      ['DEV', 'https://dev.to/houdaifa_drahm/building-an-http-server-in-c-with-nonblocking-io-and-epoll-f84'],
      ['Medium', 'https://medium.com/@houdaifadrahm/building-an-http-server-in-c-with-nonblocking-i-o-and-epoll-7519c8b39233'],
      ['Hashnode', 'https://houdaifadrahm.hashnode.dev/building-an-http-server-in-c-with-nonblocking-i-o-and-epoll'],
    ],
  },
  {
    title: 'Building a Real-Time Multiplayer Game with NestJS and Socket.IO',
    summary: 'How a match goes from login and matchmaking to game updates, reconnection and match history.',
    links: [
      ['DEV', 'https://dev.to/houdaifa_drahm/building-a-real-time-multiplayer-game-with-nestjs-and-socketio-nmb'],
      ['Medium', 'https://medium.com/@houdaifadrahm/building-a-real-time-multiplayer-game-with-nestjs-and-socket-io-6b7762c32fa1'],
      ['Hashnode', 'https://houdaifadrahm.hashnode.dev/building-a-real-time-multiplayer-game-with-nestjs-and-socket-io'],
    ],
  },
];

export default function Writing() {
  return (
    <section id="writing" className="block writing">
      <h2>Writing</h2>
      <div>
        {guides.map(({ title, summary, links }) => (
          <article key={title}>
            <h3><a href={links[0][1]}>{title}</a></h3>
            <p>{summary}</p>
            <p className="writing-links">
              {links.map(([platform, href]) => <a key={platform} href={href} aria-label={`Read ${title} on ${platform}`}>{platform}</a>)}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
