import { CSSProperties, ReactNode } from 'react';
import styles from './Card.module.css';

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'sm' | 'md' | 'lg';
  style?: CSSProperties;
  onClick?: () => void;
  onMouseEnter?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseLeave?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

const Card = ({ children, className = '', padding = 'md', style, ...rest }: CardProps) => (
  <div className={`${styles.card} ${styles[padding]} ${className}`} style={style} {...rest}>
    {children}
  </div>
);

export default Card;