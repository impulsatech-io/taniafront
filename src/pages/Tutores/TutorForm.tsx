import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams, Link } from 'react-router-dom';
import apiClient from '../../api/axiosClient';
import { Tutor } from '../../types';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Spinner from '../../components/common/Spinner';
import Card from '../../components/common/Card';
import toast from 'react-hot-toast';
import { FiSave, FiArrowLeft, FiPlus, FiTrash2 } from 'react-icons/fi';

const tutorSchema = z.object({
  nombre: z.string().min(1, 'Obligatorio'),
  rut: z.string().min(1, 'Obligatorio'),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  telefono: z.string().optional(),
  direccion: z.string().optional(),
  estado: z.enum(['ACTIVO', 'INACTIVO']),
  integrantesFamilia: z.array(z.object({
    nombre: z.string().min(1, 'Nombre obligatorio'),
    edad: z.preprocess((v) => (v ? Number(v) : undefined), z.number().positive().optional()),
    profesion: z.string().optional(),
    horario: z.string().optional(),
  })).optional(),
});

type TutorFormData = z.infer<typeof tutorSchema>;

const TutorForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = Boolean(id);

  const { data: tutor, isLoading } = useQuery({
    queryKey: ['tutor', id],
    queryFn: async () => { const { data } = await apiClient.get<Tutor>(`/tutores/${id}`); return data; },
    enabled: isEdit,
  });

  const { register, handleSubmit, control, formState: { errors } } = useForm<TutorFormData>({
    resolver: zodResolver(tutorSchema),
    defaultValues: { nombre: '', rut: '', estado: 'ACTIVO', integrantesFamilia: [] },
    values: tutor as any,
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'integrantesFamilia' });

  const mutation = useMutation({
    mutationFn: (data: TutorFormData) => isEdit ? apiClient.put(`/tutores/${id}`, data) : apiClient.post('/tutores', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tutores'] });
      toast.success(isEdit ? 'Tutor actualizado' : 'Tutor creado');
      navigate('/tutores');
    },
    onError: () => toast.error('Error al guardar'),
  });

  if (isEdit && isLoading) return <Spinner />;

  const onSubmit = (data: TutorFormData) => mutation.mutate(data);

  return (
    <div>
      <div className="header-row">
        <div>
          <Link to="/tutores" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}><FiArrowLeft /> Volver</Link>
          <h1>{isEdit ? 'Editar tutor' : 'Nuevo tutor'}</h1>
        </div>
      </div>
      <Card>
        <form onSubmit={handleSubmit(onSubmit)}>
          <h3>Información del tutor</h3>
          <div className="form-grid" style={{ marginTop: '1rem' }}>
            <Input label="Nombre *" {...register('nombre')} error={errors.nombre?.message} />
            <Input label="RUT *" {...register('rut')} error={errors.rut?.message} />
            <Input label="Email" {...register('email')} error={errors.email?.message} />
            <Input label="Teléfono" {...register('telefono')} />
            <Input label="Dirección" {...register('direccion')} />
            <select {...register('estado')} style={{ backgroundColor: '#1c2128', color: 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', padding: '0.65rem 0.85rem' }}>
              <option value="ACTIVO">Activo</option>
              <option value="INACTIVO">Inactivo</option>
            </select>
          </div>

          <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Integrantes de la familia</h3>
          {fields.map((field, index) => (
            <div key={field.id} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <Input {...register(`integrantesFamilia.${index}.nombre`)} placeholder="Nombre" style={{ flex: '1 1 150px' }} />
              <Input {...register(`integrantesFamilia.${index}.edad`)} placeholder="Edad" type="number" style={{ width: '80px' }} />
              <Input {...register(`integrantesFamilia.${index}.profesion`)} placeholder="Profesión" style={{ flex: '1 1 120px' }} />
              <Input {...register(`integrantesFamilia.${index}.horario`)} placeholder="Horario" style={{ flex: '1 1 120px' }} />
              <Button variant="danger" size="sm" icon={<FiTrash2 />} onClick={() => remove(index)} />
            </div>
          ))}
          <Button type="button" variant="secondary" size="sm" icon={<FiPlus />} onClick={() => append({ nombre: '' })}>
            Agregar integrante
          </Button>

          <div className="form-actions">
            <Button type="submit" icon={<FiSave />} loading={mutation.isPending}>
              {isEdit ? 'Guardar cambios' : 'Crear tutor'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/tutores')}>Cancelar</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default TutorForm;