function AmbientBackground() {
  const particles = [
    ["12%", "18%", "0s"],
    ["22%", "72%", "1.4s"],
    ["38%", "28%", "2.2s"],
    ["58%", "64%", "0.8s"],
    ["76%", "22%", "1.8s"],
    ["88%", "70%", "2.8s"],
  ];

  return (
    <>
      <div className="app-aurora" aria-hidden="true">
        {particles.map(([left, top, delay]) => (
          <span
            key={`${left}-${top}`}
            className="particle"
            style={{ left, top, animationDelay: delay }}
          />
        ))}
      </div>
      <div className="noise-overlay" aria-hidden="true" />
    </>
  );
}

export default AmbientBackground;
