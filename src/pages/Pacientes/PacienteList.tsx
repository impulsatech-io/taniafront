import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { FiEdit, FiEye, FiTrash2, FiSearch, FiPlus } from 'react-icons/fi';
import apiClient from '../../api/axiosClient';
import { Paciente, PaginatedResponse } from '../../types';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Spinner from '../../components/common/Spinner';
import Pagination from '../../components/common/Pagination';
import Input from '../../components/common/Input';
import FloatingActionButton from '../../components/common/FloatingActionButton';
import toast from 'react-hot-toast';

const PacienteList = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [pageToken, setPageToken] = useState<string | undefined>();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['pacientes', search, pageToken],
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<Paciente>>('/pacientes', {
        params: {
          search: search || undefined,
          limit: 10,
          nextToken: pageToken,
        },
      });
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/pacientes/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pacientes'] });
      toast.success('Paciente eliminado correctamente');
    },
    onError: () => {
      toast.error('Error al eliminar el paciente');
    },
  });

  const handleDelete = (id: string, nombre: string) => {
    if (window.confirm(`¿Estás seguro de eliminar a "${nombre}"? Esta acción no se puede deshacer.`)) {
      deleteMutation.mutate(id);
    }
  };

  if (error) {
    return (
      <div className="error-page">
        <h2>Error al cargar pacientes</h2>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
          Verifica tu conexión e inténtalo nuevamente.
        </p>
        <Button
          variant="secondary"
          onClick={() => queryClient.invalidateQueries({ queryKey: ['pacientes'] })}
        >
          Reintentar
        </Button>
      </div>
    );
  }

  const pacientes = data?.items || [];
  const totalPacientes = data?.total || pacientes.length;

  const columns = [
    {
      header: 'Nombre',
      accessor: (p: Paciente) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontWeight: 500 }}>{p.nombre}</span>
        </div>
      ),
    },
    {
      header: 'Especie',
      accessor: (p: Paciente) => (
        <Badge variant={p.especie === 'canino' ? 'info' : 'warning'} size="sm">
          {p.especie === 'canino' ? '🐕 Canino' : '🐈 Felino'}
        </Badge>
      ),
    },
    {
      header: 'Raza',
      accessor: (p: Paciente) => p.raza || '—',
    },
    {
      header: 'Estado',
      accessor: (p: Paciente) => {
        const variant =
          p.estado === 'ACTIVO' ? 'success' : p.estado === 'INACTIVO' ? 'warning' : 'danger';
        return <Badge variant={variant} size="sm">{p.estado}</Badge>;
      },
    },
    {
      header: 'Tutor ID',
      accessor: (p: Paciente) => (
        <span style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
          {p.tutorId?.substring(0, 8)}...
        </span>
      ),
    },
    {
      header: 'Acciones',
      width: '140px',
      accessor: (p: Paciente) => (
        <div style={{ display: 'flex', gap: '0.3rem' }}>
          <Link to={`/pacientes/${p.id}`} title="Ver detalle">
            <Button variant="ghost" size="sm" icon={<FiEye />} />
          </Link>
          <Link to={`/pacientes/${p.id}/editar`} title="Editar paciente">
            <Button variant="ghost" size="sm" icon={<FiEdit />} />
          </Link>
          <Button
            variant="ghost"
            size="sm"
            icon={<FiTrash2 />}
            onClick={() => handleDelete(p.id, p.nombre)}
            title="Eliminar paciente"
          />
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="header-row">
        <div>
          <h1>Pacientes</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: '-0.25rem', fontSize: '0.9rem' }}>
            {totalPacientes} paciente{totalPacientes !== 1 ? 's' : ''} registrado{totalPacientes !== 1 ? 's' : ''}
          </p>
        </div>
        <Link to="/pacientes/nuevo">
          <Button icon={<FiPlus />}>Nuevo paciente</Button>
        </Link>
      </div>

      <div className="search-bar">
        <FiSearch />
        <Input
          placeholder="Buscar por nombre del paciente..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPageToken(undefined);
          }}
        />
      </div>

      {isLoading ? (
        <Spinner text="Cargando pacientes..." />
      ) : (
        <>
          <Table
            columns={columns}
            data={pacientes}
            emptyMessage="No se encontraron pacientes registrados"
          />
          <Pagination
            onNext={() => setPageToken(data?.nextToken)}
            onPrev={() => setPageToken(undefined)}
            hasNext={!!data?.nextToken}
            hasPrev={!!pageToken}
          />
        </>
      )}

      <FloatingActionButton
        onClick={() => navigate('/pacientes/nuevo')}
        label="Nuevo paciente"
      />
    </div>
  );
};

export default PacienteList;