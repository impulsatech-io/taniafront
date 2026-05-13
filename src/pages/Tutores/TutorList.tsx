import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FiEdit, FiEye, FiTrash2, FiSearch, FiPlus } from 'react-icons/fi';
import apiClient from '../../api/axiosClient';
import { Tutor, PaginatedResponse } from '../../types';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Spinner from '../../components/common/Spinner';
import Pagination from '../../components/common/Pagination';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';

const TutorList = () => {
  const [search, setSearch] = useState('');
  const [pageToken, setPageToken] = useState<string | undefined>();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['tutores', search, pageToken],
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<Tutor>>('/tutores', {
        params: { search: search || undefined, limit: 10, nextToken: pageToken },
      });
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/tutores/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tutores'] });
      toast.success('Tutor eliminado');
    },
  });

  const tutores = data?.items || [];

  const columns = [
    { header: 'Nombre', accessor: (t: Tutor) => <span style={{ fontWeight: 500 }}>{t.nombre}</span> },
    { header: 'RUT', accessor: (t: Tutor) => t.rut },
    { header: 'Teléfono', accessor: (t: Tutor) => t.telefono || '—' },
    { header: 'Email', accessor: (t: Tutor) => t.email || '—' },
    {
      header: 'Estado',
      accessor: (t: Tutor) => (
        <Badge variant={t.estado === 'ACTIVO' ? 'success' : 'warning'} size="sm">{t.estado}</Badge>
      ),
    },
    {
      header: 'Acciones',
      width: '120px',
      accessor: (t: Tutor) => (
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <Link to={`/tutores/${t.id}`}><Button variant="ghost" size="sm" icon={<FiEye />} /></Link>
          <Link to={`/tutores/${t.id}/editar`}><Button variant="ghost" size="sm" icon={<FiEdit />} /></Link>
          <Button variant="ghost" size="sm" icon={<FiTrash2 />} onClick={() => { if (confirm('¿Eliminar?')) deleteMutation.mutate(t.id); }} />
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="header-row">
        <h1>Tutores</h1>
        <Link to="/tutores/nuevo"><Button icon={<FiPlus />}>Nuevo tutor</Button></Link>
      </div>
      <div className="search-bar">
        <FiSearch />
        <Input placeholder="Buscar..." value={search} onChange={(e) => { setSearch(e.target.value); setPageToken(undefined); }} />
      </div>
      {isLoading ? <Spinner /> : (
        <>
          <Table columns={columns} data={tutores} emptyMessage="No se encontraron tutores" />
          <Pagination onNext={() => setPageToken(data?.nextToken)} onPrev={() => setPageToken(undefined)} hasNext={!!data?.nextToken} hasPrev={!!pageToken} />
        </>
      )}
    </div>
  );
};

export default TutorList;