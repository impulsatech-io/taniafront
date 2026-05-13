import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams, Link } from 'react-router-dom';
import apiClient from '../../api/axiosClient';
import { FichaClinica, Paciente, TipoFicha } from '../../types';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Spinner from '../../components/common/Spinner';
import Card from '../../components/common/Card';
import toast from 'react-hot-toast';
import { FiSave, FiArrowLeft } from 'react-icons/fi';

const fichaSchema = z.object({
  tipo: z.enum(['EVALUACION_INICIAL', 'SEGUIMIENTO', 'INFORME_ETOLOGICO', 'RECETA'], { required_error: 'Selecciona el tipo' }),
  pacienteId: z.string().min(1, 'Selecciona un paciente'),
  tutorId: z.string().min(1, 'El ID del tutor es obligatorio'),
  fechaCreacion: z.string().optional(),
  contenido: z.record(z.any()).optional(),
});

type FichaFormData = z.infer<typeof fichaSchema>;

const FichaForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = Boolean(id);

  const { data: ficha, isLoading: fichaLoading } = useQuery({
    queryKey: ['ficha', id],
    queryFn: async () => { const { data } = await apiClient.get<FichaClinica>(`/fichas/${id}`); return data; },
    enabled: isEdit,
  });

  const { data: pacientes } = useQuery({
    queryKey: ['pacientes-select'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ items: Paciente[] }>('/pacientes', { params: { limit: 200 } });
      return data.items;
    },
  });

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FichaFormData>({
    resolver: zodResolver(fichaSchema),
    defaultValues: { tipo: 'EVALUACION_INICIAL', pacienteId: '', tutorId: '', contenido: {} },
    values: ficha ? { ...ficha, contenido: ficha.contenido || {} } : undefined,
  });

  const tipoSeleccionado = watch('tipo');

  const mutation = useMutation({
    mutationFn: (data: FichaFormData) =>
      isEdit ? apiClient.put(`/fichas/${id}`, data) : apiClient.post('/fichas', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fichas'] });
      toast.success(isEdit ? 'Ficha actualizada' : 'Ficha creada');
      navigate('/fichas');
    },
    onError: () => toast.error('Error al guardar'),
  });

  if (isEdit && fichaLoading) return <Spinner />;

  const onSubmit = (data: FichaFormData) => mutation.mutate(data);

  const updateContenido = (key: string, value: any) => {
    const currentContenido = watch('contenido') || {};
    setValue('contenido', { ...currentContenido, [key]: value });
  };

  const contenidoActual = watch('contenido') || {};

  return (
    <div>
      <div className="header-row">
        <div>
          <Link to="/fichas" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}><FiArrowLeft /> Volver</Link>
          <h1>{isEdit ? 'Editar ficha' : 'Nueva ficha clínica'}</h1>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-grid">
            <Select
              label="Tipo de ficha *"
              {...register('tipo')}
              options={[
                { value: 'EVALUACION_INICIAL', label: 'Evaluación Inicial' },
                { value: 'SEGUIMIENTO', label: 'Seguimiento' },
                { value: 'INFORME_ETOLOGICO', label: 'Informe Etológico' },
                { value: 'RECETA', label: 'Receta de Etología' },
              ]}
              error={errors.tipo?.message}
            />
            <Select
              label="Paciente *"
              {...register('pacienteId')}
              options={[
                { value: '', label: 'Seleccionar...' },
                ...(pacientes || []).map((p) => ({ value: p.id, label: p.nombre })),
              ]}
              error={errors.pacienteId?.message}
            />
            <Input label="ID Tutor *" {...register('tutorId')} error={errors.tutorId?.message} />
            <Input label="Fecha" type="date" {...register('fechaCreacion')} />
          </div>

          <div style={{ marginTop: '2rem' }}>
            {tipoSeleccionado === 'EVALUACION_INICIAL' && (
              <>
                <h3>Motivo de consulta</h3>
                <textarea
                  value={contenidoActual.motivoConsulta || ''}
                  onChange={(e) => updateContenido('motivoConsulta', e.target.value)}
                  rows={3}
                  style={{ width: '100%', marginBottom: '1rem' }}
                  placeholder="Describe el motivo de consulta..."
                />
                <h3>Historia clínica médica</h3>
                <textarea
                  value={contenidoActual.historiaMedica || ''}
                  onChange={(e) => updateContenido('historiaMedica', e.target.value)}
                  rows={3}
                  style={{ width: '100%', marginBottom: '1rem' }}
                  placeholder="Vacunas, enfermedades previas, medicamentos..."
                />
                <h3>Diagnóstico</h3>
                <Input
                  value={contenidoActual.diagnostico || ''}
                  onChange={(e) => updateContenido('diagnostico', e.target.value)}
                  placeholder="Diagnóstico principal"
                />
                <h3 style={{ marginTop: '1rem' }}>Plan terapéutico</h3>
                <textarea
                  value={contenidoActual.planTerapeutico || ''}
                  onChange={(e) => updateContenido('planTerapeutico', e.target.value)}
                  rows={4}
                  style={{ width: '100%' }}
                  placeholder="Describe el plan terapéutico..."
                />
              </>
            )}

            {tipoSeleccionado === 'SEGUIMIENTO' && (
              <>
                <h3>Observación del tutor</h3>
                <textarea value={contenidoActual.observacionTutor || ''} onChange={(e) => updateContenido('observacionTutor', e.target.value)} rows={3} style={{ width: '100%', marginBottom: '1rem' }} placeholder="Observaciones del tutor..." />
                <h3>Avances / Retrocesos</h3>
                <textarea value={contenidoActual.avances || ''} onChange={(e) => updateContenido('avances', e.target.value)} rows={3} style={{ width: '100%', marginBottom: '1rem' }} placeholder="Avances observados..." />
                <h3>Ajustes al plan</h3>
                <textarea value={contenidoActual.ajustesPlan || ''} onChange={(e) => updateContenido('ajustesPlan', e.target.value)} rows={3} style={{ width: '100%' }} placeholder="Modificaciones al plan..." />
              </>
            )}

            {tipoSeleccionado === 'INFORME_ETOLOGICO' && (
              <>
                <h3>Diagnóstico final</h3>
                <Input value={contenidoActual.diagnosticoFinal || ''} onChange={(e) => updateContenido('diagnosticoFinal', e.target.value)} placeholder="Diagnóstico final detallado" />
                <h3 style={{ marginTop: '1rem' }}>Análisis de riesgo (Joel Dehasse)</h3>
                <Input type="number" value={contenidoActual.puntuacionRiesgo || ''} onChange={(e) => updateContenido('puntuacionRiesgo', e.target.value)} placeholder="Puntuación de riesgo" />
                <h3 style={{ marginTop: '1rem' }}>Recomendación</h3>
                <Select
                  value={contenidoActual.recomendacionEutanasia || 'no'}
                  onChange={(e) => updateContenido('recomendacionEutanasia', e.target.value)}
                  options={[
                    { value: 'no', label: 'No procede eutanasia' },
                    { value: 'si', label: 'Sí procede eutanasia' },
                  ]}
                />
                <h3 style={{ marginTop: '1rem' }}>Anexos</h3>
                <textarea value={contenidoActual.anexos || ''} onChange={(e) => updateContenido('anexos', e.target.value)} rows={3} style={{ width: '100%' }} placeholder="URLs de fotografías, documentos, etc." />
              </>
            )}

            {tipoSeleccionado === 'RECETA' && (
              <>
                <h3>Indicaciones prácticas diarias</h3>
                <textarea value={contenidoActual.indicaciones || ''} onChange={(e) => updateContenido('indicaciones', e.target.value)} rows={5} style={{ width: '100%', marginBottom: '1rem' }} placeholder="Indicaciones diarias para el tutor..." />
                <h3>Ejercicios conductuales</h3>
                <textarea value={contenidoActual.ejercicios || ''} onChange={(e) => updateContenido('ejercicios', e.target.value)} rows={5} style={{ width: '100%' }} placeholder="Ejercicios conductuales recomendados..." />
              </>
            )}
          </div>

          <div className="form-actions">
            <Button type="submit" icon={<FiSave />} loading={mutation.isPending}>
              {isEdit ? 'Guardar cambios' : 'Crear ficha'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/fichas')}>Cancelar</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default FichaForm;