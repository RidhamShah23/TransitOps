import React from 'react';

const COLORS = ['#16a34a', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const hash = (str) => {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
};

const Avatar = ({ name, size = 'md' }) => {
  const initials = (name || '?')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const color = COLORS[hash(name || '') % COLORS.length];
  const sizes = { sm: 'w-7 h-7 text-[10px]', md: 'w-9 h-9 text-xs', lg: 'w-14 h-14 text-lg' };
  return (
    <div className={`${sizes[size] || sizes.md} rounded-full flex items-center justify-center font-semibold text-white shrink-0`} style={{ backgroundColor: color }}>
      {initials}
    </div>
  );
};

export default Avatar;
