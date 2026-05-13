import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../api/axiosClient';
import { Recompensa, VeterinariaDerivadora } from '../../types';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Spinner from '../../components/common/Spinner';
import Select from '../../components/common/Select';
import Card from '../../components/common/Card';
import toast from 'react-hot-toast';
import { FiCheck, FiGift } from 'react-icons/fi';

const RecompensasList = () => {
  const queryClient = useQueryClient();
  const [selectedVet, setSelectedVet] = useState('');

  const { data: veterinarias } = useQuery({
    queryKey: ['veterinarias'],
    queryFn: async () => {
      const { data } = await apiClient.get<VeterinariaDerivadora[]>('/derivaciones/veterinarias');
      return data || [];
    },
  });

  const { data: recompensas, isLoading } = useQuery({
    queryKey: ['recompensas', selectedVet],
    queryFn: async () => {
      const { data } = await apiClient.get<Recompensa[]>('/derivaciones/recompensas', {
        params: { vetId: selectedVet },
      });
      return data || [];
    },
    enabled: !!selectedVet,
  });

  const canjearMutation = useMutation({
    mutationFn: (recompensaId: string) =>
      apiClient.put(`/derivaciones/recompensas/${recompensaId}/canjear`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recompensas'] });
      toast.success('Recompensa canjeada exitosamente');
    },
    onError: () => toast.error('Error al canjear la recompensa'),
  });

  const handleCanjear = (recompensaId: string) => {
    if (window.confirm('¿Confirmar que se ha entregado esta charla gratuita?')) {
      canjearMutation.mutate(recompensaId);
    }
  };

  const columns = [
    {
      header: 'Fecha otorgada',
      accessor: (r: Recompensa) =>
        r.fechaOtorgada
          ? new Date(r.fechaOtorgada).toLocaleDateString('es-CL', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          : '—',
    },
    {
      header: 'Tipo',
      accessor: () => (
        <Badge variant="warning" size="sm">
          <FiGift style={{ marginRight: '0.25rem' }} />
          Charla gratuita
        </Badge>
      ),
    },
    {
      header: 'Estado',
      accessor: (r: Recompensa) =>
        r.canjeada ? (
          <Badge variant="neutral" size="sm">
            Canjeada
          </Badge>
        ) : (
          <Badge variant="success" size="sm">
            Disponible
          </Badge>
        ),
    },
    {
      header: 'Acción',
      width: '120px',
      accessor: (r: Recompensa) =>
        !r.canjeada ? (
          <Button
            size="sm"
            variant="success"
            icon={<FiCheck />}
            onClick={() => handleCanjear(r.id)}
            loading={canjearMutation.isPending}
          >
            Canjear
          </Button>
        ) : (
          <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>
            Entregada
          </span>
        ),
    },
  ];

  const recompensasDisponibles = recompensas?.filter((r) => !r.canjeada).length || 0;
  const recompensasTotal = recompensas?.length || 0;

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <Select
          label="Seleccionar veterinaria"
          value={selectedVet}
          onChange={(e) => setSelectedVet(e.target.value)}
          options={[
            { value: '', label: '-- Elegir veterinaria --' },
            ...(veterinarias || []).map((v) => ({
              value: v.id,
              label: v.nombre,
            })),
          ]}
          style={{ minWidth: '300px' }}
        />
      </div>

      {!selectedVet && (
        <div className="empty-state">
          <span style={{ fontSize: '3rem' }}>🎁</span>
          <h3>Recompensas por derivaciones</h3>
          <p>Selecciona una veterinaria para ver sus charlas gratuitas obtenidas</p>
        </div>
      )}

      {selectedVet && (
        <Card style={{ marginBottom: '1.5rem' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-around',
              textAlign: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div>
              <p style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-gold)' }}>
                {recompensasTotal}
              </p>
              <p style={{ color: 'var(--color-text-secondary)' }}>Total charlas obtenidas</p>
            </div>
            <div>
              <p style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-mint)' }}>
                {recompensasDisponibles}
              </p>
              <p style={{ color: 'var(--color-text-secondary)' }}>Disponibles para canjear</p>
            </div>
            <div>
              <p style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-text-secondary)' }}>
                {recompensasTotal - recompensasDisponibles}
              </p>
              <p style={{ color: 'var(--color-text-secondary)' }}>Ya canjeadas</p>
            </div>
          </div>
        </Card>
      )}

      {selectedVet && isLoading && <Spinner text="Cargando recompensas..." />}

      {selectedVet && !isLoading && (
        <Table
          columns={columns}
          data={recompensas || []}
          emptyMessage="Esta veterinaria aún no tiene recompensas"
        />
      )}
    </div>
  );
};

export default RecompensasList;