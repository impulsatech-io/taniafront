import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../api/axiosClient';
import { VeterinariaDerivadora } from '../../types';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Spinner from '../../components/common/Spinner';
import Card from '../../components/common/Card';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2 } from 'react-icons/fi';

const VeterinariasList = () => {
  const queryClient = useQueryClient();
  const [nuevaVet, setNuevaVet] = useState({
    nombre: '',
    contacto: '',
    telefono: '',
    direccion: '',
  });

  const { data: veterinarias, isLoading } = useQuery({
    queryKey: ['veterinarias'],
    queryFn: async () => {
      const { data } = await apiClient.get<VeterinariaDerivadora[]>('/derivaciones/veterinarias');
      return data || [];
    },
  });

  const createVetMutation = useMutation({
    mutationFn: (data: any) => apiClient.post('/derivaciones/veterinarias', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veterinarias'] });
      toast.success('Veterinaria agregada correctamente');
      setNuevaVet({ nombre: '', contacto: '', telefono: '', direccion: '' });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Error al agregar veterinaria');
    },
  });

  const deleteVetMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/derivaciones/veterinarias/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veterinarias'] });
      toast.success('Veterinaria eliminada');
    },
    onError: () => toast.error('Error al eliminar veterinaria'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevaVet.nombre.trim()) {
      toast.error('El nombre es obligatorio');
      return;
    }
    createVetMutation.mutate({
      nombre: nuevaVet.nombre,
      contacto: nuevaVet.contacto || undefined,
      telefono: nuevaVet.telefono || undefined,
      direccion: nuevaVet.direccion || undefined,
      fechaConvenio: new Date().toISOString(),
    });
  };

  const handleDelete = (id: string, nombre: string) => {
    if (window.confirm(`¿Eliminar a ${nombre}? Esta acción no se puede deshacer.`)) {
      deleteVetMutation.mutate(id);
    }
  };

  const columns = [
    {
      header: 'Nombre',
      accessor: (v: VeterinariaDerivadora) => (
        <span style={{ fontWeight: 500 }}>{v.nombre}</span>
      ),
    },
    {
      header: 'Contacto',
      accessor: (v: VeterinariaDerivadora) => v.contacto || '—',
    },
    {
      header: 'Teléfono',
      accessor: (v: VeterinariaDerivadora) => v.telefono || '—',
    },
    {
      header: 'Dirección',
      accessor: (v: VeterinariaDerivadora) => v.direccion || '—',
    },
    {
      header: 'Fecha convenio',
      accessor: (v: VeterinariaDerivadora) =>
        v.fechaConvenio
          ? new Date(v.fechaConvenio).toLocaleDateString('es-CL', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            })
          : '—',
    },
    {
      header: 'Acciones',
      width: '80px',
      accessor: (v: VeterinariaDerivadora) => (
        <Button
          variant="ghost"
          size="sm"
          icon={<FiTrash2 />}
          onClick={() => handleDelete(v.id, v.nombre)}
          title="Eliminar veterinaria"
        />
      ),
    },
  ];

  return (
    <div>
      <Card style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Agregar nueva veterinaria derivadora</h3>
        <form onSubmit={handleSubmit}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem',
              marginBottom: '1rem',
            }}
          >
            <Input
              placeholder="Nombre de la veterinaria *"
              value={nuevaVet.nombre}
              onChange={(e) => setNuevaVet({ ...nuevaVet, nombre: e.target.value })}
              required
            />
            <Input
              placeholder="Persona de contacto"
              value={nuevaVet.contacto}
              onChange={(e) => setNuevaVet({ ...nuevaVet, contacto: e.target.value })}
            />
            <Input
              placeholder="Teléfono"
              value={nuevaVet.telefono}
              onChange={(e) => setNuevaVet({ ...nuevaVet, telefono: e.target.value })}
            />
            <Input
              placeholder="Dirección"
              value={nuevaVet.direccion}
              onChange={(e) => setNuevaVet({ ...nuevaVet, direccion: e.target.value })}
            />
          </div>
          <Button
            type="submit"
            icon={<FiPlus />}
            loading={createVetMutation.isPending}
          >
            Agregar veterinaria
          </Button>
        </form>
      </Card>

      {isLoading ? (
        <Spinner text="Cargando veterinarias..." />
      ) : (
        <Table
          columns={columns}
          data={veterinarias || []}
          emptyMessage="No hay veterinarias derivadoras registradas"
        />
      )}
    </div>
  );
};

export default VeterinariasList;