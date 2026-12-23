import Film from './Film';

export default function RotaviseFilm({ active }) {
  return (
    <>
      <Film active={active} seconds={28.7} file="/work/rotavise-film" label="Rotavise: a field is chosen on the map, then wheat, faba bean, sugar beet and barley grow on it, one year after the other" />
      <p className="film-note">The film shows the finished idea. The prototype is still being built.</p>
    </>
  );
}
