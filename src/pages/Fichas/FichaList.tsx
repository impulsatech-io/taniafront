import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FiPlus, FiSearch, FiEye } from 'react-icons/fi';
import apiClient from '../../api/axiosClient';
import { FichaClinica, Paciente, PaginatedResponse } from '../../types';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Spinner from '../../components/common/Spinner';
import Select from '../../components/common/Select';
import Input from '../../components/common/Input';

const tipoLabels: Record<string, string> = {
  EVALUACION_INICIAL: 'Evaluación Inicial',
  SEGUIMIENTO: 'Seguimiento',
  INFORME_ETOLOGICO: 'Informe Etológico',
  RECETA: 'Receta',
};

const tipoBadgeVariant: Record<string, 'info' | 'success' | 'warning' | 'neutral'> = {
  EVALUACION_INICIAL: 'info',
  SEGUIMIENTO: 'success',
  INFORME_ETOLOGICO: 'warning',
  RECETA: 'neutral',
};

const FichaList = () => {
  const [pacienteId, setPacienteId] = useState('');
  const [search, setSearch] = useState('');

  const { data: pacientes } = useQuery({
    queryKey: ['pacientes-select'],
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<Paciente>>('/pacientes', { params: { limit: 100 } });
      return data.items;
    },
  });

  const { data: fichas, isLoading } = useQuery({
    queryKey: ['fichas', pacienteId],
    queryFn: async () => {
      const { data } = await apiClient.get<FichaClinica[]>('/fichas', { params: { pacienteId } });
      return data;
    },
    enabled: !!pacienteId,
  });

  const fichasFiltradas = fichas?.filter((f) => {
    if (!search) return true;
    return f.tipo.toLowerCase().includes(search.toLowerCase()) ||
           f.pacienteId.toLowerCase().includes(search.toLowerCase());
  });

  const columns = [
    {
      header: 'Tipo',
      accessor: (f: FichaClinica) => (
        <Badge variant={tipoBadgeVariant[f.tipo] || 'neutral'} size="sm">
          {tipoLabels[f.tipo] || f.tipo}
        </Badge>
      ),
    },
    {
      header: 'Fecha',
      accessor: (f: FichaClinica) =>
        f.fechaCreacion ? new Date(f.fechaCreacion).toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—',
    },
    {
      header: 'Paciente',
      accessor: (f: FichaClinica) => f.pacienteId,
    },
    {
      header: 'Acciones',
      width: '100px',
      accessor: (f: FichaClinica) => (
        <Link to={`/fichas/${f.id}/editar`}>
          <Button variant="ghost" size="sm" icon={<FiEye />}>Ver</Button>
        </Link>
      ),
    },
  ];

  return (
    <div>
      <div className="header-row">
        <h1>Fichas Clínicas</h1>
        <Link to="/fichas/nueva">
          <Button icon={<FiPlus />}>Nueva ficha</Button>
        </Link>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <Select
          label="Paciente"
          value={pacienteId}
          onChange={(e) => setPacienteId(e.target.value)}
          options={[
            { value: '', label: 'Seleccionar paciente...' },
            ...(pacientes || []).map((p) => ({ value: p.id, label: p.nombre })),
          ]}
          style={{ minWidth: '250px' }}
        />
        {pacienteId && (
          <div className="search-bar" style={{ marginBottom: 0, flex: 1 }}>
            <FiSearch />
            <Input placeholder="Filtrar..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        )}
      </div>

      {!pacienteId && (
        <div className="empty-state">
          <span style={{ fontSize: '3rem' }}>📋</span>
          <p>Selecciona un paciente para ver sus fichas clínicas</p>
        </div>
      )}

      {pacienteId && isLoading && <Spinner text="Cargando fichas..." />}

      {pacienteId && !isLoading && (
        <Table
          columns={columns}
          data={fichasFiltradas || []}
          emptyMessage="No hay fichas clínicas para este paciente"
        />
      )}
    </div>
  );
};

export default FichaList;