import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import LiveDemo from './components/LiveDemo';
import { LOAD } from './components/games/load';

const box = document.querySelector('[data-demo]');
LOAD[box.dataset.demo]().then(({ default: Demo }) => {
  hydrateRoot(box, <StrictMode><LiveDemo Demo={Demo} box={box} /></StrictMode>);
});
