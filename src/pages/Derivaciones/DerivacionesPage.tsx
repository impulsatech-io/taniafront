import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../api/axiosClient';
import { VeterinariaDerivadora, Derivacion, Recompensa } from '../../types';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Table from '../../components/common/Table';
import Badge from '../../components/common/Badge';
import Spinner from '../../components/common/Spinner';
import Card from '../../components/common/Card';
import toast from 'react-hot-toast';
import { FiPlus, FiRefreshCw } from 'react-icons/fi';

const DerivacionesPage = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'veterinarias' | 'derivaciones' | 'recompensas'>('veterinarias');
  const [selectedVet, setSelectedVet] = useState('');
  const [nuevaVet, setNuevaVet] = useState({ nombre: '', contacto: '', telefono: '' });

  const { data: veterinarias, isLoading: vetLoading } = useQuery({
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
      toast.success('Veterinaria agregada');
      setNuevaVet({ nombre: '', contacto: '', telefono: '' });
    },
    onError: () => toast.error('Error al agregar veterinaria'),
  });

  const { data: derivaciones, isLoading: derLoading } = useQuery({
    queryKey: ['derivaciones', selectedVet],
    queryFn: async () => {
      const { data } = await apiClient.get<Derivacion[]>('/derivaciones', {
        params: { veterinariaId: selectedVet },
      });
      return data || [];
    },
    enabled: tab === 'derivaciones' && !!selectedVet,
  });

  const { data: puntosActivos } = useQuery({
    queryKey: ['puntos-activos', selectedVet],
    queryFn: async () => {
      const { data } = await apiClient.get<{ total: number }>('/derivaciones', {
        params: { vetId: selectedVet, puntos: 'true' },
      });
      return data;
    },
    enabled: tab === 'derivaciones' && !!selectedVet,
  });

  const { data: recompensas, isLoading: recLoading } = useQuery({
    queryKey: ['recompensas', selectedVet],
    queryFn: async () => {
      const { data } = await apiClient.get<Recompensa[]>('/derivaciones/recompensas', {
        params: { vetId: selectedVet },
      });
      return data || [];
    },
    enabled: tab === 'recompensas' && !!selectedVet,
  });

  const createDerivacionMutation = useMutation({
    mutationFn: (data: any) => apiClient.post('/derivaciones', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['derivaciones'] });
      queryClient.invalidateQueries({ queryKey: ['puntos-activos'] });
      queryClient.invalidateQueries({ queryKey: ['recompensas'] });
      toast.success('Derivación registrada');
    },
    onError: () => toast.error('Error al registrar derivación'),
  });

  const canjearRecompensaMutation = useMutation({
    mutationFn: (recompensaId: string) => apiClient.put(`/derivaciones/recompensas/${recompensaId}/canjear`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recompensas'] });
      toast.success('Recompensa canjeada');
    },
    onError: () => toast.error('Error al canjear'),
  });

  const vetColumns = [
    { header: 'Nombre', accessor: (v: VeterinariaDerivadora) => <span style={{ fontWeight: 500 }}>{v.nombre}</span> },
    { header: 'Contacto', accessor: (v: VeterinariaDerivadora) => v.contacto || '—' },
    { header: 'Teléfono', accessor: (v: VeterinariaDerivadora) => v.telefono || '—' },
    {
      header: 'Convenio',
      accessor: (v: VeterinariaDerivadora) =>
        v.fechaConvenio ? new Date(v.fechaConvenio).toLocaleDateString('es-CL') : '—',
    },
  ];

  const derColumns = [
    {
      header: 'Fecha',
      accessor: (d: Derivacion) => new Date(d.fechaDerivacion).toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    },
    {
      header: 'Tipo',
      accessor: (d: Derivacion) => (
        <Badge variant={d.tipo === 'CONTACTO' ? 'info' : 'success'} size="sm">
          {d.tipo === 'CONTACTO' ? '📞 Contacto' : '✅ Consulta'}
        </Badge>
      ),
    },
    { header: 'Puntos', accessor: (d: Derivacion) => <span style={{ fontWeight: 600, color: 'var(--color-gold)' }}>+{d.puntosOtorgados}</span> },
    { header: 'Motivo', accessor: (d: Derivacion) => d.motivo },
    {
      header: 'Expira',
      accessor: (d: Derivacion) =>
        d.expirationDate ? new Date(d.expirationDate).toLocaleDateString('es-CL') : '—',
    },
    {
      header: 'Usado',
      accessor: (d: Derivacion) => (
        <Badge variant={d.used ? 'danger' : 'success'} size="sm">
          {d.used ? 'Canjeado' : 'Activo'}
        </Badge>
      ),
    },
  ];

  const recomColumns = [
    {
      header: 'Fecha',
      accessor: (r: Recompensa) => new Date(r.fechaOtorgada).toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    },
    {
      header: 'Estado',
      accessor: (r: Recompensa) => (
        <Badge variant={r.canjeada ? 'danger' : 'success'} size="sm">
          {r.canjeada ? 'Canjeada' : 'Disponible'}
        </Badge>
      ),
    },
    {
      header: 'Acción',
      accessor: (r: Recompensa) =>
        !r.canjeada ? (
          <Button
            size="sm"
            variant="success"
            onClick={() => {
              if (confirm('¿Marcar como canjeada?')) canjearRecompensaMutation.mutate(r.id);
            }}
          >
            Canjear
          </Button>
        ) : null,
    },
  ];

  return (
    <div>
      <h1>Derivaciones</h1>

      <div className="tabs">
        <button className={`tab ${tab === 'veterinarias' ? 'active' : ''}`} onClick={() => setTab('veterinarias')}>
          Veterinarias
        </button>
        <button className={`tab ${tab === 'derivaciones' ? 'active' : ''}`} onClick={() => setTab('derivaciones')}>
          Derivaciones
        </button>
        <button className={`tab ${tab === 'recompensas' ? 'active' : ''}`} onClick={() => setTab('recompensas')}>
          Recompensas
        </button>
      </div>

      {tab === 'veterinarias' && (
        <div>
          <Card style={{ marginBottom: '1.5rem' }}>
            <h3>Agregar nueva veterinaria</h3>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <Input
                placeholder="Nombre *"
                value={nuevaVet.nombre}
                onChange={(e) => setNuevaVet({ ...nuevaVet, nombre: e.target.value })}
                style={{ flex: '1 1 200px' }}
              />
              <Input
                placeholder="Contacto"
                value={nuevaVet.contacto}
                onChange={(e) => setNuevaVet({ ...nuevaVet, contacto: e.target.value })}
                style={{ flex: '1 1 200px' }}
              />
              <Input
                placeholder="Teléfono"
                value={nuevaVet.telefono}
                onChange={(e) => setNuevaVet({ ...nuevaVet, telefono: e.target.value })}
                style={{ flex: '1 1 200px' }}
              />
              <Button
                icon={<FiPlus />}
                onClick={() => {
                  if (!nuevaVet.nombre.trim()) { toast.error('Nombre obligatorio'); return; }
                  createVetMutation.mutate(nuevaVet);
                }}
                loading={createVetMutation.isPending}
              >
                Agregar
              </Button>
            </div>
          </Card>

          {vetLoading ? <Spinner /> : (
            <Table columns={vetColumns} data={veterinarias || []} emptyMessage="No hay veterinarias registradas" />
          )}
        </div>
      )}

      {tab === 'derivaciones' && (
        <div>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <Select
              label="Veterinaria"
              value={selectedVet}
              onChange={(e) => setSelectedVet(e.target.value)}
              options={[
                { value: '', label: 'Seleccionar veterinaria...' },
                ...(veterinarias || []).map((v) => ({ value: v.id, label: v.nombre })),
              ]}
              style={{ minWidth: '250px' }}
            />
            {selectedVet && (
              <>
                <Button
                  icon={<FiPlus />}
                  onClick={() =>
                    createDerivacionMutation.mutate({
                      veterinariaId: selectedVet,
                      tipo: 'CONTACTO',
                      motivo: 'Nuevo contacto derivado',
                      fechaDerivacion: new Date().toISOString(),
                    })
                  }
                  loading={createDerivacionMutation.isPending}
                >
                  Registrar contacto (+1 punto)
                </Button>
                <Button
                  variant="success"
                  icon={<FiPlus />}
                  onClick={() =>
                    createDerivacionMutation.mutate({
                      veterinariaId: selectedVet,
                      tipo: 'CONSULTA',
                      motivo: 'Consulta realizada',
                      fechaDerivacion: new Date().toISOString(),
                    })
                  }
                  loading={createDerivacionMutation.isPending}
                >
                  Registrar consulta (+3 puntos)
                </Button>
              </>
            )}
          </div>

          {selectedVet && puntosActivos && (
            <Card style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
              <h3>Puntos activos</h3>
              <p style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-gold)', fontFamily: 'var(--font-heading)' }}>
                {puntosActivos.total}
              </p>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
                {puntosActivos.total >= 30 ? '🎉 ¡Tiene puntos suficientes para una charla gratis!' : `Faltan ${30 - puntosActivos.total} puntos para una charla gratis`}
              </p>
            </Card>
          )}

          {!selectedVet && (
            <div className="empty-state">
              <span>🏥</span>
              <p>Selecciona una veterinaria para ver sus derivaciones</p>
            </div>
          )}

          {selectedVet && derLoading && <Spinner />}
          {selectedVet && !derLoading && (
            <Table columns={derColumns} data={derivaciones || []} emptyMessage="No hay derivaciones registradas" />
          )}
        </div>
      )}

      {tab === 'recompensas' && (
        <div>
          <div style={{ marginBottom: '1.5rem' }}>
            <Select
              label="Veterinaria"
              value={selectedVet}
              onChange={(e) => setSelectedVet(e.target.value)}
              options={[
                { value: '', label: 'Seleccionar veterinaria...' },
                ...(veterinarias || []).map((v) => ({ value: v.id, label: v.nombre })),
              ]}
              style={{ minWidth: '250px' }}
            />
          </div>

          {!selectedVet && (
            <div className="empty-state">
              <span>🎁</span>
              <p>Selecciona una veterinaria para ver sus recompensas</p>
            </div>
          )}

          {selectedVet && recLoading && <Spinner />}
          {selectedVet && !recLoading && (
            <Table columns={recomColumns} data={recompensas || []} emptyMessage="No hay recompensas disponibles" />
          )}
        </div>
      )}
    </div>
  );
};

export default DerivacionesPage;