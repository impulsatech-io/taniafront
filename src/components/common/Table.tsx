import { ReactNode } from 'react';
import styles from './Table.module.css';

interface Column<T = any> {
  header: string;
  accessor: keyof T | ((item: T) => ReactNode);
  width?: string;
}

interface TableProps<T = any> {
  columns: Column<T>[];
  data: T[];
  onRowClick?: (item: T) => void;
  loading?: boolean;
  emptyMessage?: string;
}

const Table = <T,>({ columns, data, onRowClick, loading, emptyMessage = 'No hay datos disponibles' }: TableProps<T>) => (
  <div className={styles.tableWrapper}>
    <table className={styles.table}>
      <thead>
        <tr>
          {columns.map((col, idx) => (
            <th key={idx} style={col.width ? { width: col.width } : undefined}>
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {loading && (
          <tr>
            <td colSpan={columns.length} className={styles.center}>
              <div className={styles.loadingDots}>
                <span></span><span></span><span></span>
              </div>
            </td>
          </tr>
        )}
        {!loading && data.length === 0 && (
          <tr>
            <td colSpan={columns.length} className={styles.center}>
              <div className={styles.empty}>
                <span className={styles.emptyIcon}>📋</span>
                <p>{emptyMessage}</p>
              </div>
            </td>
          </tr>
        )}
        {!loading && data.map((row, rowIndex) => (
          <tr
            key={(row as any).id || rowIndex}
            className={`${styles.row} ${onRowClick ? styles.clickable : ''}`}
            onClick={() => onRowClick?.(row)}
          >
            {columns.map((col, colIndex) => (
              <td key={colIndex}>
                {typeof col.accessor === 'function'
                  ? col.accessor(row)
                  : String((row as any)[col.accessor] ?? '')}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default Table;