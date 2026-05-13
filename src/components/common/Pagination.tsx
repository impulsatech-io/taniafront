import Button from './Button';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import styles from './Pagination.module.css';

interface PaginationProps {
  onNext?: () => void;
  onPrev?: () => void;
  hasNext?: boolean;
  hasPrev?: boolean;
  total?: number;
  current?: number;
}

const Pagination = ({ onNext, onPrev, hasNext, hasPrev }: PaginationProps) => (
  <div className={styles.pagination}>
    <Button
      variant="secondary"
      size="sm"
      onClick={onPrev}
      disabled={!hasPrev}
      icon={<FiChevronLeft />}
    >
      Anterior
    </Button>
    <Button
      variant="secondary"
      size="sm"
      onClick={onNext}
      disabled={!hasNext}
      icon={<FiChevronRight />}
    >
      Siguiente
    </Button>
  </div>
);

export default Pagination;