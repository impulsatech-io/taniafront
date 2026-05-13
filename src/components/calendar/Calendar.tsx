import { useCallback, useMemo, useState } from 'react';
import { Calendar as BigCalendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { es } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../api/axiosClient';
import { EventoCalendario } from '../../types';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import styles from './Calendar.module.css';

const locales = { es };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const Calendar = () => {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Partial<EventoCalendario> | null>(null);
  const [filters, setFilters] = useState({ categoria: 'todas', pacienteId: '' });

  const { data: eventos = [], isLoading } = useQuery<EventoCalendario[]>({
    queryKey: ['eventos'],
    queryFn: async () => {
      const { data } = await apiClient.get('/calendario', {
        params: { yearMonth: format(new Date(), 'yyyy-MM') },
      });
      return data.items || [];
    },
  });

  const eventosFiltrados = useMemo(() => {
    return eventos.filter((e) => {
      if (filters.categoria !== 'todas' && e.categoria !== filters.categoria) return false;
      if (filters.pacienteId && e.pacienteId !== filters.pacienteId) return false;
      return true;
    });
  }, [eventos, filters]);

  const createMutation = useMutation({
    mutationFn: (evento: any) => apiClient.post('/calendario', evento),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['eventos'] });
      toast.success('Evento creado correctamente');
      setModalOpen(false);
    },
    onError: () => toast.error('Error al crear el evento'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiClient.put(`/calendario/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['eventos'] });
      toast.success('Evento actualizado correctamente');
      setModalOpen(false);
    },
    onError: () => toast.error('Error al actualizar el evento'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/calendario/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['eventos'] });
      toast.success('Evento eliminado correctamente');
      setModalOpen(false);
    },
    onError: () => toast.error('Error al eliminar el evento'),
  });

  const handleSelectSlot = useCallback(({ start, end }: { start: Date; end: Date }) => {
    setSelectedEvent({
      titulo: '',
      fechaInicio: start.toISOString(),
      fechaFin: end.toISOString(),
      todoElDia: false,
      tipo: '',
      color: '#7c9a6e',
      categoria: 'Profesional',
      estado: 'PROGRAMADA',
      recordatorios: [],
    });
    setModalOpen(true);
  }, []);

  const handleSelectEvent = useCallback((event: EventoCalendario) => {
    setSelectedEvent(event);
    setModalOpen(true);
  }, []);

  const eventPropGetter = useCallback(
    (event: EventoCalendario) => ({
      style: {
        backgroundColor: event.color,
        borderColor: event.color,
        borderRadius: '4px',
        opacity: event.estado === 'CANCELADA' ? 0.5 : 1,
        color: '#fff',
        fontWeight: 500,
        fontSize: '0.85rem',
      },
    }),
    []
  );

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const formData = new FormData(form);

    const data = {
      titulo: formData.get('titulo') as string,
      tipo: formData.get('tipo') as string,
      color: formData.get('color') as string,
      categoria: formData.get('categoria') as string,
      estado: formData.get('estado') as string,
      notas: formData.get('notas') as string,
      pacienteId: (formData.get('pacienteId') as string) || undefined,
      tutorId: (formData.get('tutorId') as string) || undefined,
      fechaInicio: selectedEvent?.fechaInicio || new Date().toISOString(),
      fechaFin: selectedEvent?.fechaFin || new Date().toISOString(),
      todoElDia: false,
      repeticion: 'ninguna',
      recordatorios: [],
    };

    if (!data.titulo.trim()) {
      toast.error('El título es obligatorio');
      return;
    }

    if (selectedEvent?.id) {
      updateMutation.mutate({ id: selectedEvent.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDeleteEvent = () => {
    if (selectedEvent?.id && window.confirm('¿Eliminar este evento permanentemente?')) {
      deleteMutation.mutate(selectedEvent.id);
    }
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-secondary)' }}>
        Cargando calendario...
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.filters}>
        <Select
          value={filters.categoria}
          onChange={(e) => setFilters({ ...filters, categoria: e.target.value })}
          options={[
            { value: 'todas', label: 'Todas las categorías' },
            { value: 'Profesional', label: 'Profesional' },
            { value: 'Personal', label: 'Personal' },
          ]}
          style={{ minWidth: '200px' }}
        />
        <Input
          placeholder="Filtrar por ID de paciente"
          value={filters.pacienteId}
          onChange={(e) => setFilters({ ...filters, pacienteId: e.target.value })}
          style={{ maxWidth: '220px' }}
        />
      </div>

      <div style={{ background: 'var(--glass-bg)', borderRadius: 'var(--radius-lg)', padding: '1rem', border: '1px solid var(--glass-border)' }}>
        <BigCalendar
          localizer={localizer}
          events={eventosFiltrados}
          startAccessor={(e: any) => new Date(e.fechaInicio)}
          endAccessor={(e: any) => new Date(e.fechaFin)}
          views={[Views.MONTH, Views.WEEK, Views.DAY]}
          defaultView={Views.MONTH}
          selectable
          onSelectSlot={handleSelectSlot}
          onSelectEvent={handleSelectEvent}
          eventPropGetter={eventPropGetter}
          style={{ height: 'calc(100vh - 280px)' }}
          messages={{
            today: 'Hoy',
            previous: 'Anterior',
            next: 'Siguiente',
            month: 'Mes',
            week: 'Semana',
            day: 'Día',
            agenda: 'Agenda',
            date: 'Fecha',
            time: 'Hora',
            event: 'Evento',
            noEventsInRange: 'Sin eventos en este período',
            showMore: (total: number) => `+${total} más`,
          }}
        />
      </div>

      {modalOpen && (
        <Modal
          onClose={() => setModalOpen(false)}
          titulo={selectedEvent?.id ? 'Editar evento' : 'Nuevo evento'}
          size="md"
        >
          <form onSubmit={handleFormSubmit}>
            <Input
              name="titulo"
              label="Título *"
              defaultValue={selectedEvent?.titulo || ''}
              placeholder="Ej: Consulta etológica, Reunión personal..."
              required
              autoFocus
            />

            <Input
              name="tipo"
              label="Tipo (texto libre)"
              defaultValue={selectedEvent?.tipo || ''}
              placeholder="Ej: Primera consulta, Seguimiento, Cumpleaños..."
            />

            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500, color: 'var(--color-cream)', fontSize: '0.9rem' }}>
                  Color
                </label>
                <input
                  name="color"
                  type="color"
                  defaultValue={selectedEvent?.color || '#7c9a6e'}
                  style={{ width: '60px', height: '40px', padding: '2px', cursor: 'pointer' }}
                />
              </div>
              <Select
                name="categoria"
                label="Categoría"
                defaultValue={selectedEvent?.categoria || 'Profesional'}
                options={[
                  { value: 'Profesional', label: 'Profesional' },
                  { value: 'Personal', label: 'Personal' },
                ]}
                style={{ flex: 2 }}
              />
            </div>

            <Select
              name="estado"
              label="Estado"
              defaultValue={selectedEvent?.estado || 'PROGRAMADA'}
              options={[
                { value: 'PROGRAMADA', label: 'Programada' },
                { value: 'CONFIRMADA', label: 'Confirmada' },
                { value: 'REALIZADA', label: 'Realizada' },
                { value: 'CANCELADA', label: 'Cancelada' },
              ]}
            />

            <Input
              name="pacienteId"
              label="ID del Paciente (opcional)"
              defaultValue={selectedEvent?.pacienteId || ''}
              placeholder="Solo para eventos profesionales"
            />

            <Input
              name="tutorId"
              label="ID del Tutor (opcional)"
              defaultValue={selectedEvent?.tutorId || ''}
              placeholder="Solo para eventos profesionales"
            />

            <div style={{ marginTop: '0.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500, color: 'var(--color-cream)', fontSize: '0.9rem' }}>
                Notas internas
              </label>
              <textarea
                name="notas"
                defaultValue={selectedEvent?.notas || ''}
                rows={3}
                style={{ width: '100%' }}
                placeholder="Notas adicionales..."
              />
            </div>

            <div className={styles.formActions}>
              <Button
                type="submit"
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {selectedEvent?.id ? 'Actualizar evento' : 'Crear evento'}
              </Button>
              {selectedEvent?.id && (
                <Button
                  type="button"
                  variant="danger"
                  onClick={handleDeleteEvent}
                  loading={deleteMutation.isPending}
                >
                  Eliminar evento
                </Button>
              )}
              <Button
                type="button"
                variant="secondary"
                onClick={() => setModalOpen(false)}
              >
                Cancelar
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Calendar;