import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import apiClient from '../../api/axiosClient';
import { Tutor } from '../../types';
import Spinner from '../../components/common/Spinner';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import { FiEdit, FiArrowLeft } from 'react-icons/fi';

const TutorDetail = () => {
  const { id } = useParams();
  const { data: tutor, isLoading } = useQuery({
    queryKey: ['tutor', id],
    queryFn: async () => { const { data } = await apiClient.get<Tutor>(`/tutores/${id}`); return data; },
  });

  if (isLoading) return <Spinner />;
  if (!tutor) return <div className="error-page"><h2>Tutor no encontrado</h2><Link to="/tutores">Volver</Link></div>;

  return (
    <div>
      <div className="header-row">
        <div>
          <Link to="/tutores" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}><FiArrowLeft /> Volver</Link>
          <h1>{tutor.nombre}</h1>
        </div>
        <Link to={`/tutores/${tutor.id}/editar`}><Button icon={<FiEdit />}>Editar</Button></Link>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        <Card>
          <h3>Información</h3>
          <div style={{ display: 'grid', gap: '0.75rem', marginTop: '1rem' }}>
            <InfoRow label="RUT" value={tutor.rut} />
            <InfoRow label="Email" value={tutor.email} />
            <InfoRow label="Teléfono" value={tutor.telefono} />
            <InfoRow label="Dirección" value={tutor.direccion} />
            <div><span style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>Estado</span><div style={{ marginTop: '0.25rem' }}><Badge variant={tutor.estado === 'ACTIVO' ? 'success' : 'warning'}>{tutor.estado}</Badge></div></div>
          </div>
        </Card>
        {tutor.integrantesFamilia && tutor.integrantesFamilia.length > 0 && (
          <Card>
            <h3>Familia ({tutor.integrantesFamilia.length})</h3>
            <ul style={{ marginTop: '1rem', display: 'grid', gap: '0.5rem' }}>
              {tutor.integrantesFamilia.map((int, idx) => (
                <li key={idx} style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-sm)' }}>
                  <strong>{int.nombre}</strong> {int.edad && `(${int.edad} años)`} {int.profesion && `— ${int.profesion}`} {int.horario && `— ${int.horario}`}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
};

const InfoRow = ({ label, value }: { label: string; value?: string }) => (
  <div><span style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>{label}</span><p style={{ marginTop: '0.15rem', fontWeight: 500 }}>{value || '—'}</p></div>
);

export default TutorDetail;