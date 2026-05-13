import { FiPlus } from 'react-icons/fi';
import styles from './FAB.module.css';

interface FABProps {
  onClick: () => void;
  label?: string;
}

const FloatingActionButton = ({ onClick, label }: FABProps) => (
  <button className={styles.fab} onClick={onClick} title={label} aria-label={label}>
    <FiPlus size={22} />
    {label && <span className={styles.tooltip}>{label}</span>}
  </button>
);

export default FloatingActionButton;