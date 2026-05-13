import styles from './Badge.module.css';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'danger' | 'warning' | 'info' | 'neutral';
  size?: 'sm' | 'md';
}

const Badge = ({ children, variant = 'neutral', size = 'md' }: BadgeProps) => (
  <span className={`${styles.badge} ${styles[variant]} ${styles[size]}`}>{children}</span>
);

export default Badge;