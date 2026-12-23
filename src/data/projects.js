const GH = 'https://github.com/Houdaifa1';

// room: the height of each demo on a laptop and on a phone, kept free so nothing jumps when one loads.
// The order around the circle: the colourful ones beside the first, the dark ones behind the hole.
export const projects = [
  {
    id: 'ft-transcendence', action: 'Play', room: [535, 421], demo: 'netpong', name: 'ft_transcendence', line: 'Multiplayer air hockey in four arenas',
    tags: ['NestJS', 'TypeScript', 'Socket.io', 'JWT', 'OAuth 2.0', 'Docker', 'GitHub Actions', 'DigitalOcean', 'PostgreSQL', 'TypeORM', 'React'],
    text: 'NETPONG is an online air hockey game with four arenas, matchmaking, leaderboards and live chat. I was the tech lead. It runs on NestJS services, with Socket.io for the game rooms and GitHub Actions for deployment.',
    page: '/work/netpong/', repo: 'https://github.com/fttranscendenceorganization/ft_transcendence',
  },
  {
    id: 'rotavise', action: 'Watch', room: [489, 361], demo: 'rotavise', name: 'Rotavise', line: 'Crop rotations planned from space',
    tags: ['TypeScript', 'React', 'NestJS', 'Python', 'PostgreSQL', 'NASA data', 'Satellite maps', 'Docker'],
    text: 'A farmer in Morocco picks a field and sees what to plant, year after year. It uses NASA weather, climate and satellite data. It is being built for NASA Space Apps 2026.',
    page: '/work/rotavise/', repo: `${GH}/Rotavise-SpaceApps`,
  },
  {
    id: 'cub3d', action: 'Play', room: [488, 399], demo: 'cub3d', name: 'cub3D', line: 'A 3D engine written in C',
    tags: ['C', 'Raycasting', 'MinilibX', '3D Math', 'DDA', 'OpenGL concepts'],
    text: 'A raycasting engine in C, like the first shooters: a flat map becomes a 3D view, one ray per column of the screen. It has doors and a minimap.',
    page: '/work/cub3d/', repo: `${GH}/cub3d`,
  },
  {
    id: 'philosophers', action: 'Try it', room: [526, 764], demo: 'philosophers', name: 'Philosophers', line: 'Threads that share forks',
    tags: ['C', 'pthreads', 'Mutexes', 'Semaphores', 'Deadlock Prevention'],
    text: 'Every philosopher is a thread and every fork is a mutex. They eat, sleep and think with no deadlock and no data race. Change the numbers to make one starve.',
    page: '/work/philosophers/', repo: `${GH}/philosophers`,
  },
  {
    id: 'minishell', action: 'Try it', room: [424, 463], demo: 'minishell', name: 'Minishell', line: 'A Unix shell you can type in',
    tags: ['C', 'POSIX', 'Unix Signals', 'Bash', 'Process Management'],
    text: 'A Unix shell in C with pipes, redirections, heredocs, environment variables and signals.',
    page: '/work/minishell/', repo: `${GH}/minishell`,
  },
  {
    id: 'inception', action: 'Try it', room: [447, 781], demo: 'inception', name: 'Inception', line: 'Three containers you can break',
    tags: ['Docker Compose', 'Nginx', 'TLS/SSL', 'MariaDB', 'WordPress'],
    text: 'Nginx with TLS, WordPress and MariaDB, each in its own Docker container on a private network. Stop or crash one and see what happens to the site.',
    page: '/work/inception/', repo: `${GH}/inception`,
  },
  {
    id: 'webserv', action: 'Try it', room: [459, 483], demo: 'webserv', name: 'Webserv', line: 'An HTTP server you can call',
    tags: ['C++', 'HTTP/1.1', 'poll()/select()', 'epoll', 'CGI', 'TCP Sockets'],
    text: 'An HTTP/1.1 server in C++ with no external library. It handles many connections at once with poll(), select() or epoll. It supports GET, POST, DELETE, chunked bodies and CGI scripts.',
    page: '/work/webserv/', repo: `${GH}/webserv`,
  },
  {
    id: 'push-swap', action: 'Try it', room: [277, 338], demo: 'pushswap', name: 'Push_swap', line: 'Sorting with two stacks',
    tags: ['C', 'Radix Sort', 'Stack Operations', 'Algorithm Optimization'],
    text: 'Sorts numbers with two stacks and eleven allowed moves. For every number it looks for the cheapest move.',
    page: '/work/push-swap/', repo: `${GH}/push_swap`,
  },
  {
    id: 'netpractice', action: 'Try it', room: [383, 448], demo: 'netpractice', name: 'NetPractice', line: 'Subnets, masks and routes',
    tags: ['TCP/IP', 'Subnetting', 'CIDR', 'Routing', 'IPv4'],
    text: 'Ten broken networks to repair, from two machines on one cable to several routers. The calculator here does the subnet math.',
    page: '/work/netpractice/',
  },
  {
    id: 'core-42', name: 'Core 42 projects', line: 'libft, printf and ten C++ modules',
    tags: ['C', 'C++', 'Libft', 'ft_printf', 'Get_Next_Line', 'Born2beroot', 'OOP', 'STL'],
    text: 'The smaller projects from 1337: my own C library, printf, a line reader, messages sent with Unix signals, a hardened Linux server and ten C++ modules, from classes to the STL.',
    repos: [['libft', 'libft'], ['ft_printf', 'ft_printf'], ['get_next_line', 'get_next_line'], ['minitalk', 'minitalk'],
      ...Array.from({ length: 10 }, (_, i) => [`cpp${String(i).padStart(2, '0')}`, `C++ 0${i}`])].map(([slug, label]) => ({ label, href: `${GH}/${slug}` })),
  },
  {
    id: 'pinterest-automation', name: 'Pinterest Automation', line: 'Posts planned and scheduled',
    tags: ['TypeScript', 'React', 'Hono', 'Cloudflare D1', 'Workers', 'GitHub Actions'],
    text: 'Plans and schedules Pinterest posts for several members. They sign in with Google, their credentials are encrypted, and each one only sees their own data.',
    live: 'https://automation.houdaifa.dev/', page: '/work/pinterest-automation/', repo: `${GH}/pinterest-automation-web`,
    image: '/work/pinterest-automation.webp', alt: 'Pinterest Automation sign-in screen with the headline Your Pinterest, in good hands',
  },
  {
    id: 'bindery', name: 'Bindery', line: 'PDFs made in your browser',
    tags: ['JavaScript', 'File System Access API', 'Web Workers', 'pdf-lib', 'Tesseract OCR'],
    text: 'Turns folders of page images into PDFs and merges fillable forms. Everything happens in your browser, so no file is uploaded.',
    live: 'https://bindery.houdaifa.dev/', page: '/work/bindery/', repo: `${GH}/pagemill`,
    image: '/work/bindery.webp', alt: 'Bindery start screen asking for a folder of page images',
  },
  {
    id: 'so-long', action: 'Play', room: [485, 433], demo: 'solong', name: 'so_long', line: 'A maze where the ghosts hunt you',
    tags: ['C', 'MinilibX', '2D Graphics', 'Game Loop', 'Map Parsing'],
    text: 'A maze game in C with MinilibX. Eat every dot and get out before the ghosts reach you.',
    page: '/work/so-long/', repo: `${GH}/so_long`,
  },
  {
    id: 'crochet-simplified', action: 'Watch', room: [456, 306], demo: 'crochet', name: 'Crochet Simplified', line: 'A pattern library drawn by one thread',
    tags: ['Astro', 'TypeScript', 'Payload CMS', 'SQLite', 'Playwright', 'Cloudflare Workers'],
    text: 'A live library of crochet patterns. On the homepage, one thread draws seven pieces as you scroll. I built the site, its admin and the publishing pipeline.',
    live: 'https://crochetsimplified.com/', page: '/work/crochet-simplified/', repo: `${GH}/crochet-simple`,
  },
];
