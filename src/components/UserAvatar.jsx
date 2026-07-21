import React from 'react';

export default function UserAvatar({ avatar, size = '32px', style = {}, className = '' }) {
  const isUrl = avatar && typeof avatar === 'string' && (
    avatar.startsWith('http://') || 
    avatar.startsWith('https://') || 
    avatar.startsWith('data:')
  );

  if (isUrl) {
    return (
      <img 
        src={avatar} 
        alt="Avatar" 
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
          flexShrink: 0,
          display: 'inline-block',
          ...style
        }} 
        className={className}
      />
    );
  }

  return (
    <span 
      style={{
        fontSize: typeof size === 'number' ? `${size * 0.65}px` : `calc(${size} * 0.65)`,
        lineHeight: 1,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        flexShrink: 0,
        ...style
      }} 
      className={className}
    >
      {avatar || '👨‍🚀'}
    </span>
  );
}
