import React from 'react';

const Logo = ({ size = 'medium', showTagline = true, onClick }) => {
  const getIconSize = () => {
    if (size === 'small') return 36;
    if (size === 'large') return 52;
    return 42;
  };

  const getTextSize = () => {
    if (size === 'small') return 18;
    if (size === 'large') return 28;
    return 22;
  };

  const iconDim = getIconSize();
  const fontSize = getTextSize();

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        cursor: onClick ? 'pointer' : 'default',
      }}
      onClick={onClick}
    >
      <img
        src="/favicon.svg"
        alt="Iskawarqab Logo Icon"
        style={{
          width: iconDim,
          height: iconDim,
          borderRadius: size === 'small' ? 10 : 14,
          boxShadow: '0 0 20px rgba(74, 222, 128, 0.3)',
          objectFit: 'contain',
        }}
      />
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span
          style={{
            fontSize: fontSize,
            fontWeight: 800,
            color: '#ffffff',
            lineHeight: 1,
            letterSpacing: '-0.02em',
            fontFamily: "'Inter', sans-serif",
          }}
        >
          Iskawarqab
        </span>
        {showTagline && (
          <span
            style={{
              fontSize: size === 'small' ? 9 : 10,
              fontWeight: 700,
              color: '#4ade80',
              letterSpacing: '0.08em',
              marginTop: 3,
              textTransform: 'uppercase',
            }}
          >
            Smart Money, Better Future
          </span>
        )}
      </div>
    </div>
  );
};

export default Logo;
