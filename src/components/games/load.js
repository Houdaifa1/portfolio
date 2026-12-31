// Every demo is its own file and is fetched when it is needed.
export const LOAD = {
  netpong: () => import('./NetpongGallery'),
  crochet: () => import('./CrochetFilm'),
  rotavise: () => import('./RotaviseFilm'),
  minishell: () => import('./MinishellGame'),
  inception: () => import('./DockerGame'),
  philosophers: () => import('./PhilosophersGame'),
  webserv: () => import('./WebservGame'),
  pushswap: () => import('./PushSwapGame'),
  solong: () => import('./SoLongGame'),
  cub3d: () => import('./Cub3DGame'),
  netpractice: () => import('./NetPracticeGame'),
};
