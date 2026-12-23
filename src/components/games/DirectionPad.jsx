const BUTTONS = [['up', 'Up', 'M6 15l6-6 6 6'], ['left', 'Left', 'M15 6l-6 6 6 6'], ['down', 'Down', 'M6 9l6 6 6-6'], ['right', 'Right', 'M9 6l6 6-6 6']];

// Touch screens only. Hidden with a mouse by CSS.
export default function DirectionPad({ onPress, onRelease, labels = {}, children }) {
  return (
    <div className="pad">
      <div className="pad-keys">
        {BUTTONS.map(([direction, label, path]) => (
          <button key={direction} type="button" className={`pad-${direction}`} aria-label={labels[direction] ?? label}
            onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); onPress(direction); }}
            onPointerUp={() => onRelease?.(direction)}
            onPointerCancel={() => onRelease?.(direction)}
            onContextMenu={e => e.preventDefault()}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg>
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}
