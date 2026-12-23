# houdaifa.dev

My portfolio. Backend and DevOps, a lot of C and C++, and projects that circle a black hole.

React 18 and Vite 5, plain CSS, WebGL2 for the black hole. No UI library. The site is prerendered, so every text is in the HTML before any script runs.

## Projects you can try in the page

| Project | What you can do |
|---|---|
| ft_transcendence | Play air hockey in four arenas, or walk through the NETPONG screens |
| Minishell | Type commands with pipes, redirections, heredocs, quotes and variables |
| Inception | Stop or crash a container and see what the visitor gets |
| Philosophers | Run the simulation with your own numbers |
| Webserv | Send requests and read the answers |
| Push_swap | Follow every move of the sort, up to 100 numbers |
| so_long | Escape three ghosts |
| cub3D | Walk through three maps |
| NetPractice | Compute a subnet |
| Crochet Simplified, Rotavise | Watch the film |

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes the site to `dist/`, and `npm run preview` serves it.

## Where things are

```
src/data/              the projects and the /work/ pages
src/space/             the black hole
src/components/Orbit.jsx     the circle of projects
src/components/Projects.jsx  opening and closing one
src/components/games/        the demos, with their rules in engines/
scripts/prerender.mjs        HTML, structured data and sitemap
```

Cloudflare Pages deploys every push to `main`.

## Pictures

The sky is made from NASA pictures. The Rotavise film uses NASA Blue Marble and Sentinel-2 cloudless by EOX (contains modified Copernicus Sentinel data 2016), and models and textures from Poly Haven.
