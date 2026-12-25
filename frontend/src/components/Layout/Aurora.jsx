// Slow drifting colour behind every customer page; the glass surfaces above pick it up. Plain gradients (no blur
// filter) and transform-only movement, so it costs next to nothing.
const Aurora = () => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
    <span className="aurora-orb -left-[18vmax] -top-[22vmax] h-[62vmax] w-[62vmax] bg-[radial-gradient(circle,rgba(233,79,155,0.2),transparent_66%)] [--drift-x:14vw] [--drift-y:10vh]" />
    <span className="aurora-orb -right-[20vmax] top-[4vh] h-[60vmax] w-[60vmax] bg-[radial-gradient(circle,rgba(154,109,232,0.21),transparent_66%)] [--drift-x:-12vw] [--drift-y:14vh] [animation-duration:34s]" />
    <span className="aurora-orb -bottom-[26vmax] left-[18vw] h-[58vmax] w-[58vmax] bg-[radial-gradient(circle,rgba(255,190,170,0.24),transparent_66%)] [--drift-x:10vw] [--drift-y:-12vh] [animation-duration:30s]" />
  </div>
);

export default Aurora;
