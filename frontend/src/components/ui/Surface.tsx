import React from 'react';

type Props=React.HTMLAttributes<HTMLDivElement>&{padding?:'sm'|'md'|'lg'};
export default function Surface({padding='md',className='',children,...props}:Props){
  return <div {...props} className={`bf-surface bf-surface-${padding} ${className}`.trim()}>{children}</div>;
}
