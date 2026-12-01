import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '../../utils/cn';

interface MagneticButtonProps {
  children: React.ReactNode;
  to?: string;
  href?: string;
  onClick?: (e: React.MouseEvent) => void;
  download?: string | boolean;
  target?: string;
  variant?: 'chalk' | 'slate' | 'accent';
  className?: string;
  ariaLabel?: string;
  type?: 'button' | 'submit';
}

/**
 * Lusion-inspired morphing pill CTA: resting state displays a compact indicator dot
 * on the left; hover expands the surface accent and slides in an arrow on the right.
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  to,
  href,
  onClick,
  download,
  target,
  variant = 'chalk',
  className,
  ariaLabel,
  type = 'button',
}) => {
  const variantStyles = {
    chalk:
      'bg-chalk text-background hover:bg-accent hover:text-background shadow-[0_8px_24px_rgba(0,0,0,0.28)]',
    slate:
      'bg-secondary text-text border border-border hover:border-accent/60 hover:bg-accent hover:text-background',
    accent:
      'bg-accent text-background hover:bg-chalk hover:text-background shadow-[0_8px_28px_rgba(185,244,90,0.22)]',
  };

  const innerContent = (
    <>
      <span
        aria-hidden="true"
        className="inline-block w-2 h-2 rounded-full bg-current transition-transform duration-300 ease-editorial group-hover:scale-0 shrink-0"
      />
      <span className="relative font-heading font-medium text-xs sm:text-sm uppercase tracking-[0.06em] transition-transform duration-300 ease-editorial group-hover:-translate-x-2">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="w-4 h-4 flex items-center justify-center opacity-0 -translate-x-3 transition-all duration-300 ease-editorial group-hover:opacity-100 group-hover:translate-x-0 shrink-0"
      >
        <ArrowRight className="w-4 h-4" />
      </span>
    </>
  );

  const baseClass = cn(
    'group relative inline-flex items-center gap-3 rounded-full pl-5 pr-4 py-3.5 transition-colors duration-300 ease-editorial cursor-pointer select-none overflow-hidden',
    variantStyles[variant],
    className
  );

  if (to) {
    return (
      <Link to={to} onClick={onClick} aria-label={ariaLabel} className={baseClass}>
        {innerContent}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        download={download}
        target={target}
        rel={target === '_blank' ? 'noopener noreferrer' : undefined}
        aria-label={ariaLabel}
        className={baseClass}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} aria-label={ariaLabel} className={baseClass}>
      {innerContent}
    </button>
  );
};
