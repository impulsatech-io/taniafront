import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams, Link } from 'react-router-dom';
import apiClient from '../../api/axiosClient';
import { Paciente } from '../../types';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Spinner from '../../components/common/Spinner';
import Card from '../../components/common/Card';
import toast from 'react-hot-toast';
import { FiSave, FiArrowLeft } from 'react-icons/fi';

const pacienteSchema = z.object({
  nombre: z.string().min(1, 'El nombre es obligatorio'),
  especie: z.enum(['canino', 'felino'], { required_error: 'Selecciona una especie' }),
  raza: z.string().optional(),
  color: z.string().optional(),
  fechaNacimiento: z.string().optional(),
  peso: z.preprocess(
    (val) => (val === '' || val === null ? undefined : Number(val)),
    z.number().positive('Debe ser un número positivo').optional()
  ),
  sexo: z.string().optional(),
  estadoReproductivo: z.enum(['esterilizado', 'sin esterilizar']).optional(),
  condicionCorporal: z.string().optional(),
  origen: z.string().optional(),
  estado: z.enum(['ACTIVO', 'INACTIVO', 'FALLECIDO'], { required_error: 'Selecciona un estado' }),
  tutorId: z.string().min(1, 'El ID del tutor es obligatorio'),
});

type PacienteFormData = z.infer<typeof pacienteSchema>;

const PacienteForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = Boolean(id);

  const { data: paciente, isLoading } = useQuery({
    queryKey: ['paciente', id],
    queryFn: async () => {
      const { data } = await apiClient.get<Paciente>(`/pacientes/${id}`);
      return data;
    },
    enabled: isEdit,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PacienteFormData>({
    resolver: zodResolver(pacienteSchema),
    defaultValues: {
      nombre: '',
      especie: 'canino',
      estado: 'ACTIVO',
      tutorId: '',
    },
    values: paciente ? {
      nombre: paciente.nombre,
      especie: paciente.especie,
      raza: paciente.raza || '',
      color: paciente.color || '',
      fechaNacimiento: paciente.fechaNacimiento || '',
      peso: paciente.peso,
      sexo: paciente.sexo || '',
      estadoReproductivo: paciente.estadoReproductivo,
      condicionCorporal: paciente.condicionCorporal || '',
      origen: paciente.origen || '',
      estado: paciente.estado,
      tutorId: paciente.tutorId,
    } : undefined,
  });

  const mutation = useMutation({
    mutationFn: (data: PacienteFormData) =>
      isEdit
        ? apiClient.put(`/pacientes/${id}`, data)
        : apiClient.post('/pacientes', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pacientes'] });
      toast.success(isEdit ? 'Paciente actualizado correctamente' : 'Paciente creado correctamente');
      navigate('/pacientes');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Error al guardar el paciente');
    },
  });

  if (isEdit && isLoading) return <Spinner text="Cargando datos del paciente..." />;

  const onSubmit = (data: PacienteFormData) => mutation.mutate(data);

  return (
    <div>
      <div className="header-row">
        <div>
          <Link to="/pacientes" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <FiArrowLeft /> Volver a pacientes
          </Link>
          <h1>{isEdit ? 'Editar paciente' : 'Nuevo paciente'}</h1>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)}>
          <h3 style={{ marginBottom: '1.5rem' }}>Información general</h3>
          <div className="form-grid">
            <Input label="Nombre *" {...register('nombre')} error={errors.nombre?.message} placeholder="Nombre de la mascota" />
            <Select
              label="Especie *"
              {...register('especie')}
              options={[
                { value: 'canino', label: 'Canino' },
                { value: 'felino', label: 'Felino' },
              ]}
              error={errors.especie?.message}
            />
            <Input label="Raza" {...register('raza')} placeholder="Ej: Labrador" />
            <Input label="Color" {...register('color')} placeholder="Ej: Negro" />
            <Input label="Fecha de nacimiento" type="date" {...register('fechaNacimiento')} />
            <Input label="Peso (kg)" type="number" step="0.1" {...register('peso')} error={errors.peso?.message} placeholder="0.0" />
            <Input label="Sexo" {...register('sexo')} placeholder="Macho / Hembra" />
            <Select
              label="Estado reproductivo"
              {...register('estadoReproductivo')}
              options={[
                { value: '', label: 'Sin especificar' },
                { value: 'esterilizado', label: 'Esterilizado' },
                { value: 'sin esterilizar', label: 'Sin esterilizar' },
              ]}
            />
            <Input label="Condición corporal (CC)" {...register('condicionCorporal')} placeholder="Ej: 3/5" />
            <Input label="Origen" {...register('origen')} placeholder="Ej: Derivado de Veterinaria X" />
            <Select
              label="Estado *"
              {...register('estado')}
              options={[
                { value: 'ACTIVO', label: 'Activo' },
                { value: 'INACTIVO', label: 'Inactivo' },
                { value: 'FALLECIDO', label: 'Fallecido' },
              ]}
              error={errors.estado?.message}
            />
            <Input label="ID del Tutor *" {...register('tutorId')} error={errors.tutorId?.message} placeholder="ID del tutor asignado" />
          </div>

          <div className="form-actions">
            <Button type="submit" icon={<FiSave />} loading={mutation.isPending}>
              {isEdit ? 'Guardar cambios' : 'Crear paciente'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/pacientes')}>
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default PacienteForm;