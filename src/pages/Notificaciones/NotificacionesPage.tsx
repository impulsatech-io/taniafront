import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../api/axiosClient';
import { PlantillaNotificacion } from '../../types';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Badge from '../../components/common/Badge';
import Spinner from '../../components/common/Spinner';
import Card from '../../components/common/Card';
import toast from 'react-hot-toast';
import { FiPlus, FiSend } from 'react-icons/fi';

const NotificacionesPage = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'plantillas' | 'enviar'>('plantillas');
  const [nuevaPlantilla, setNuevaPlantilla] = useState({ nombre: '', cuerpo: '', tipo: 'whatsapp' as 'whatsapp' | 'email' });
  const [envio, setEnvio] = useState({ plantillaId: '', destinatario: '', nombrePaciente: '' });

  const { data: plantillas, isLoading } = useQuery({
    queryKey: ['plantillas'],
    queryFn: async () => {
      const { data } = await apiClient.get<PlantillaNotificacion[]>('/notificaciones/plantillas');
      return data || [];
    },
  });

  const createPlantillaMutation = useMutation({
    mutationFn: (data: any) => apiClient.post('/notificaciones/plantillas', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plantillas'] });
      toast.success('Plantilla creada');
      setNuevaPlantilla({ nombre: '', cuerpo: '', tipo: 'whatsapp' });
    },
    onError: () => toast.error('Error al crear plantilla'),
  });

  const enviarMutation = useMutation({
    mutationFn: (data: any) => apiClient.post('/notificaciones/enviar', data),
    onSuccess: () => {
      toast.success('Notificación enviada');
      setEnvio({ plantillaId: '', destinatario: '', nombrePaciente: '' });
    },
    onError: () => toast.error('Error al enviar'),
  });

  const plantillaColumns = [
    { header: 'Nombre', accessor: (p: PlantillaNotificacion) => <span style={{ fontWeight: 500 }}>{p.nombre}</span> },
    {
      header: 'Tipo',
      accessor: (p: PlantillaNotificacion) => (
        <Badge variant={p.tipo === 'whatsapp' ? 'success' : 'info'} size="sm">
          {p.tipo === 'whatsapp' ? '📱 WhatsApp' : '📧 Email'}
        </Badge>
      ),
    },
    {
      header: 'Cuerpo',
      accessor: (p: PlantillaNotificacion) => (
        <span style={{ maxWidth: '300px', display: 'inline-block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {p.cuerpo}
        </span>
      ),
    },
  ];

  return (
    <div>
      <h1>Notificaciones</h1>

      <div className="tabs">
        <button className={`tab ${tab === 'plantillas' ? 'active' : ''}`} onClick={() => setTab('plantillas')}>
          Plantillas
        </button>
        <button className={`tab ${tab === 'enviar' ? 'active' : ''}`} onClick={() => setTab('enviar')}>
          Enviar
        </button>
      </div>

      {tab === 'plantillas' && (
        <div>
          <Card style={{ marginBottom: '1.5rem' }}>
            <h3>Nueva plantilla</h3>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <Input
                placeholder="Nombre *"
                value={nuevaPlantilla.nombre}
                onChange={(e) => setNuevaPlantilla({ ...nuevaPlantilla, nombre: e.target.value })}
                style={{ flex: '1 1 200px' }}
              />
              <Select
                value={nuevaPlantilla.tipo}
                onChange={(e) => setNuevaPlantilla({ ...nuevaPlantilla, tipo: e.target.value as any })}
                options={[
                  { value: 'whatsapp', label: 'WhatsApp' },
                  { value: 'email', label: 'Email' },
                ]}
                style={{ flex: '1 1 150px' }}
              />
              <Input
                placeholder="Cuerpo del mensaje (usa {{variable}}) *"
                value={nuevaPlantilla.cuerpo}
                onChange={(e) => setNuevaPlantilla({ ...nuevaPlantilla, cuerpo: e.target.value })}
                style={{ flex: '1 1 300px' }}
              />
              <Button
                icon={<FiPlus />}
                onClick={() => {
                  if (!nuevaPlantilla.nombre.trim() || !nuevaPlantilla.cuerpo.trim()) {
                    toast.error('Completa todos los campos');
                    return;
                  }
                  createPlantillaMutation.mutate(nuevaPlantilla);
                }}
                loading={createPlantillaMutation.isPending}
              >
                Crear
              </Button>
            </div>
          </Card>

          {isLoading ? <Spinner /> : (
            <Table columns={plantillaColumns} data={plantillas || []} emptyMessage="No hay plantillas creadas" />
          )}
        </div>
      )}

      {tab === 'enviar' && (
        <div>
          <Card>
            <h3>Enviar notificación</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!envio.plantillaId || !envio.destinatario) {
                  toast.error('Selecciona plantilla y destinatario');
                  return;
                }
                enviarMutation.mutate({
                  plantillaId: envio.plantillaId,
                  destinatario: envio.destinatario,
                  datos: { nombre: envio.nombrePaciente },
                });
              }}
            >
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <Select
                  label="Plantilla"
                  value={envio.plantillaId}
                  onChange={(e) => setEnvio({ ...envio, plantillaId: e.target.value })}
                  options={[
                    { value: '', label: 'Seleccionar...' },
                    ...(plantillas || []).map((p) => ({ value: p.id, label: p.nombre })),
                  ]}
                  style={{ flex: '1 1 200px' }}
                />
                <Input
                  label="Destinatario (teléfono o email)"
                  value={envio.destinatario}
                  onChange={(e) => setEnvio({ ...envio, destinatario: e.target.value })}
                  style={{ flex: '1 1 250px' }}
                />
                <Input
                  label="Nombre del paciente"
                  value={envio.nombrePaciente}
                  onChange={(e) => setEnvio({ ...envio, nombrePaciente: e.target.value })}
                  style={{ flex: '1 1 200px' }}
                />
                <Button type="submit" icon={<FiSend />} loading={enviarMutation.isPending}>
                  Enviar
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

export default NotificacionesPage;