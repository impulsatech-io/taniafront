import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../api/axiosClient';
import { Pago, CajaDiaria, Paciente, PaginatedResponse } from '../../types';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Badge from '../../components/common/Badge';
import Spinner from '../../components/common/Spinner';
import Card from '../../components/common/Card';
import toast from 'react-hot-toast';
import { FiPlus, FiDollarSign } from 'react-icons/fi';

const PagosPage = () => {
  const [tab, setTab] = useState<'pagos' | 'caja'>('pagos');
  const [pacienteId, setPacienteId] = useState('');
  const queryClient = useQueryClient();

  const { data: pacientes } = useQuery({
    queryKey: ['pacientes-select'],
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<Paciente>>('/pacientes', { params: { limit: 100 } });
      return data.items;
    },
  });

  const { data: pagos, isLoading: pagosLoading } = useQuery({
    queryKey: ['pagos', pacienteId],
    queryFn: async () => {
      const { data } = await apiClient.get<Pago[]>('/pagos', { params: { pacienteId } });
      return data || [];
    },
    enabled: !!pacienteId,
  });

  const { data: cajas, isLoading: cajaLoading } = useQuery({
    queryKey: ['cajas'],
    queryFn: async () => {
      const { data } = await apiClient.get<CajaDiaria[]>('/pagos/caja');
      return data || [];
    },
    enabled: tab === 'caja',
  });

  const createPagoMutation = useMutation({
    mutationFn: (data: any) => apiClient.post('/pagos', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pagos'] });
      toast.success('Pago registrado');
    },
    onError: () => toast.error('Error al registrar pago'),
  });

  const abrirCajaMutation = useMutation({
    mutationFn: (montoInicial: number) => apiClient.post('/pagos/caja', { montoInicial }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cajas'] });
      toast.success('Caja abierta');
    },
    onError: () => toast.error('Error al abrir caja'),
  });

  const cerrarCajaMutation = useMutation({
    mutationFn: ({ cajaId, montoFinal }: { cajaId: string; montoFinal: number }) =>
      apiClient.put('/pagos/caja/cerrar', { cajaId, montoFinal }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cajas'] });
      toast.success('Caja cerrada');
    },
    onError: () => toast.error('Error al cerrar caja'),
  });

  const pagoColumns = [
    {
      header: 'Fecha',
      accessor: (p: Pago) => p.fecha ? new Date(p.fecha).toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—',
    },
    {
      header: 'Monto',
      accessor: (p: Pago) => (
        <span style={{ fontWeight: 600, color: 'var(--color-gold)' }}>${p.monto?.toLocaleString('es-CL')}</span>
      ),
    },
    {
      header: 'Método',
      accessor: (p: Pago) => (
        <Badge variant="info" size="sm">
          {p.metodo === 'efectivo' ? '💵 Efectivo' :
           p.metodo === 'transferencia' ? '🏦 Transferencia' :
           p.metodo === 'debito' ? '💳 Débito' : '💳 Crédito'}
        </Badge>
      ),
    },
    {
      header: 'Tipo',
      accessor: (p: Pago) => (
        <Badge variant={p.esCredito ? 'warning' : 'success'} size="sm">
          {p.esCredito ? 'Crédito' : 'Contado'}
        </Badge>
      ),
    },
    { header: 'Paciente', accessor: (p: Pago) => p.pacienteId },
  ];

  const cajaColumns = [
    { header: 'Fecha', accessor: (c: CajaDiaria) => c.fecha },
    {
      header: 'Monto inicial',
      accessor: (c: CajaDiaria) => <span style={{ fontWeight: 500 }}>${c.montoInicial?.toLocaleString('es-CL')}</span>,
    },
    {
      header: 'Monto final',
      accessor: (c: CajaDiaria) =>
        c.montoFinal ? <span style={{ fontWeight: 500 }}>${c.montoFinal.toLocaleString('es-CL')}</span> : '—',
    },
    {
      header: 'Estado',
      accessor: (c: CajaDiaria) => (
        <Badge variant={c.estado === 'ABIERTA' ? 'success' : 'neutral'} size="sm">
          {c.estado}
        </Badge>
      ),
    },
    {
      header: 'Acción',
      width: '100px',
      accessor: (c: CajaDiaria) =>
        c.estado === 'ABIERTA' ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              const final = prompt('Ingrese el monto final de caja:');
              if (final && !isNaN(Number(final))) {
                cerrarCajaMutation.mutate({ cajaId: c.id, montoFinal: Number(final) });
              }
            }}
          >
            Cerrar
          </Button>
        ) : null,
    },
  ];

  return (
    <div>
      <h1>Pagos y Caja</h1>

      <div className="tabs">
        <button className={`tab ${tab === 'pagos' ? 'active' : ''}`} onClick={() => setTab('pagos')}>
          Pagos
        </button>
        <button className={`tab ${tab === 'caja' ? 'active' : ''}`} onClick={() => setTab('caja')}>
          Caja diaria
        </button>
      </div>

      {tab === 'pagos' && (
        <div>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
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
          </div>

          {pacienteId && (
            <Card style={{ marginBottom: '1.5rem' }}>
              <h3>Registrar nuevo pago</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  createPagoMutation.mutate({
                    pacienteId,
                    tutorId: fd.get('tutorId'),
                    monto: Number(fd.get('monto')),
                    metodo: fd.get('metodo'),
                    esCredito: fd.get('esCredito') === 'true',
                    fecha: new Date().toISOString(),
                  });
                  (e.target as HTMLFormElement).reset();
                }}
              >
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                  <Input name="tutorId" placeholder="ID Tutor *" required style={{ flex: '1 1 150px' }} />
                  <Input name="monto" type="number" placeholder="Monto *" required style={{ flex: '1 1 120px' }} />
                  <Select
                    name="metodo"
                    options={[
                      { value: 'efectivo', label: 'Efectivo' },
                      { value: 'transferencia', label: 'Transferencia' },
                      { value: 'debito', label: 'Débito' },
                      { value: 'credito', label: 'Crédito' },
                    ]}
                    style={{ flex: '1 1 150px' }}
                  />
                  <Select
                    name="esCredito"
                    options={[
                      { value: 'false', label: 'Contado' },
                      { value: 'true', label: 'Crédito' },
                    ]}
                    style={{ flex: '1 1 120px' }}
                  />
                  <Button type="submit" icon={<FiDollarSign />} loading={createPagoMutation.isPending}>
                    Registrar pago
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {!pacienteId && (
            <div className="empty-state">
              <span>💰</span>
              <p>Selecciona un paciente para ver sus pagos</p>
            </div>
          )}

          {pacienteId && pagosLoading && <Spinner />}
          {pacienteId && !pagosLoading && (
            <>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>
                Total: {pagos?.length || 0} pagos — Suma: $
                {pagos?.reduce((sum, p) => sum + (p.monto || 0), 0).toLocaleString('es-CL')}
              </p>
              <Table columns={pagoColumns} data={pagos || []} emptyMessage="No hay pagos registrados" />
            </>
          )}
        </div>
      )}

      {tab === 'caja' && (
        <div>
          <Button
            icon={<FiPlus />}
            onClick={() => {
              const monto = prompt('Ingrese el monto inicial de caja:');
              if (monto && !isNaN(Number(monto))) {
                abrirCajaMutation.mutate(Number(monto));
              }
            }}
            style={{ marginBottom: '1.5rem' }}
            loading={abrirCajaMutation.isPending}
          >
            Abrir caja del día
          </Button>

          {cajaLoading ? <Spinner /> : (
            <Table columns={cajaColumns} data={cajas || []} emptyMessage="No hay registros de caja" />
          )}
        </div>
      )}
    </div>
  );
};

export default PagosPage;