import React, { useMemo } from 'react';

export default function CosmicBackground() {
  // Generate deterministic subtle stars for SpaceX space backdrop
  const stars = useMemo(() => {
    const starList = [];
    for (let i = 0; i < 75; i++) {
      const size = Math.random() * 1.5 + 0.5;
      const opacity = Math.random() * 0.5 + 0.2;
      const top = Math.random() * 100;
      const left = Math.random() * 100;

      starList.push({
        id: i,
        style: {
          top: `${top}%`,
          left: `${left}%`,
          width: `${size}px`,
          height: `${size}px`,
          opacity
        }
      });
    }
    return starList;
  }, []);

  return (
    <div style={styles.backgroundContainer}>
      {/* Subtle Starfield */}
      <div style={styles.starfield}>
        {stars.map((s) => (
          <div key={s.id} style={{ ...styles.star, ...s.style }} />
        ))}
      </div>

      {/* SpaceX Technical Grid Overlay */}
      <div style={styles.gridOverlay} />
    </div>
  );
}

const styles = {
  backgroundContainer: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: 0,
    overflow: 'hidden',
    backgroundColor: '#0d1117'
  },
  starfield: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%'
  },
  star: {
    position: 'absolute',
    backgroundColor: '#8b949e',
    borderRadius: '50%'
  },
  gridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
    backgroundSize: '36px 36px',
    opacity: 0.6
  }
};
