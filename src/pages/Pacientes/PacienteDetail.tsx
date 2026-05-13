import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import apiClient from '../../api/axiosClient';
import { Paciente } from '../../types';
import Spinner from '../../components/common/Spinner';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import { FiEdit, FiArrowLeft } from 'react-icons/fi';

const PacienteDetail = () => {
  const { id } = useParams();
  const { data: paciente, isLoading, error } = useQuery({
    queryKey: ['paciente', id],
    queryFn: async () => {
      const { data } = await apiClient.get<Paciente>(`/pacientes/${id}`);
      return data;
    },
  });

  if (isLoading) return <Spinner text="Cargando paciente..." />;
  if (error || !paciente) return <div className="error-page"><h2>Paciente no encontrado</h2><Link to="/pacientes">Volver</Link></div>;

  const estadoVariant = paciente.estado === 'ACTIVO' ? 'success' : paciente.estado === 'INACTIVO' ? 'warning' : 'danger';

  return (
    <div>
      <div className="header-row">
        <div>
          <Link to="/pacientes" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <FiArrowLeft /> Volver a pacientes
          </Link>
          <h1>{paciente.nombre}</h1>
        </div>
        <Link to={`/pacientes/${paciente.id}/editar`}>
          <Button icon={<FiEdit />}>Editar</Button>
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        <Card>
          <h3>Información general</h3>
          <div style={{ display: 'grid', gap: '0.75rem', marginTop: '1rem' }}>
            <InfoRow label="Especie" value={paciente.especie === 'canino' ? '🐕 Canino' : '🐈 Felino'} />
            <InfoRow label="Raza" value={paciente.raza} />
            <InfoRow label="Color" value={paciente.color} />
            <InfoRow label="Peso" value={paciente.peso ? `${paciente.peso} kg` : undefined} />
            <InfoRow label="Sexo" value={paciente.sexo} />
            <InfoRow label="Estado reproductivo" value={paciente.estadoReproductivo} />
            <InfoRow label="Condición corporal" value={paciente.condicionCorporal} />
            <InfoRow label="Origen" value={paciente.origen} />
            <div>
              <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>Estado</span>
              <div style={{ marginTop: '0.25rem' }}>
                <Badge variant={estadoVariant}>{paciente.estado}</Badge>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <h3>Información adicional</h3>
          <div style={{ display: 'grid', gap: '0.75rem', marginTop: '1rem' }}>
            <InfoRow label="ID del paciente" value={paciente.id} />
            <InfoRow label="ID del tutor" value={paciente.tutorId} />
            <InfoRow label="Fecha de nacimiento" value={paciente.fechaNacimiento ? new Date(paciente.fechaNacimiento).toLocaleDateString('es-CL') : undefined} />
          </div>
        </Card>
      </div>
    </div>
  );
};

const InfoRow = ({ label, value }: { label: string; value?: string | number }) => (
  <div>
    <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>{label}</span>
    <p style={{ marginTop: '0.15rem', fontWeight: 500 }}>{value || '—'}</p>
  </div>
);

export default PacienteDetail;