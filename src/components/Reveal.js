import React from 'react';
import useReveal from '../hooks/useReveal';

const Reveal = ({
  as: Component = 'div',
  className = '',
  delay = 0,
  children,
  ...props
}) => {
  const ref = useReveal();
  const delayClass = delay > 0 ? `reveal-delay-${delay}` : '';

  return (
    <Component
      ref={ref}
      className={`reveal ${delayClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
};

export default Reveal;
