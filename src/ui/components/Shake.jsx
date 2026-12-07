import React from 'react';

export const Shake = ({ children }) => {
  const [on, setOn] = React.useState(false);
  const child = React.Children.only(children);
  const go = () => { if (on) return; setOn(true); setTimeout(() => setOn(false), 480); };
  return React.cloneElement(child, {
    onClick: go,
    style: { ...child.props.style, animation: on ? 'shake 0.45s ease' : undefined, cursor: 'not-allowed' },
  });
};
