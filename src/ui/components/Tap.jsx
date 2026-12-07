import React from 'react';

export const Tap = ({ children }) => {
  const [on, setOn] = React.useState(false);
  const child = React.Children.only(children);
  const orig = child.props.onClick;
  const go = (e) => { setOn(true); setTimeout(() => setOn(false), 200); orig?.(e); };
  return React.cloneElement(child, {
    onClick: go,
    style: { ...child.props.style, animation: on ? 'tap 0.2s ease' : undefined },
  });
};
