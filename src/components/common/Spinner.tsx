import styles from './Spinner.module.css';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

const Spinner = ({ size = 'md', text = 'Cargando...' }: SpinnerProps) => (
  <div className={styles.container}>
    <div className={`${styles.spinner} ${styles[size]}`}></div>
    {text && <p>{text}</p>}
  </div>
);

export default Spinner;