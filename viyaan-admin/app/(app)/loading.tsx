export default function Loading() {
  return (
    <main aria-busy="true" aria-label="Loading">
      <div className="skel" style={{ height: 48, width: 280, marginBottom: 28 }} />
      <div className="figs">{[0, 1, 2, 3].map((i) => <div key={i} className="skel" style={{ height: 150 }} />)}</div>
      <div className="skel" style={{ height: 260 }} />
    </main>
  );
}
