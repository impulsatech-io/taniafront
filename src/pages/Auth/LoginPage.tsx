import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Card from '../../components/common/Card';
import toast from 'react-hot-toast';
import { FiMail, FiLock } from 'react-icons/fi';
import styles from './LoginPage.module.css';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password.trim()) {
      toast.error('Completa todos los campos');
      return;
    }
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Bienvenida');
      navigate('/');
    } catch (err: any) {
      toast.error(err.message || 'Credenciales inválidas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <Card className={styles.card} padding="lg">
        <div className={styles.logo}>
          <span style={{ fontSize: '2.5rem' }}>🐾</span>
          <h1>VetClinic</h1>
          <p className={styles.subtitle}>Gestión Etológica Profesional</p>
        </div>
        <form onSubmit={handleSubmit} className={styles.form}>
          <Input
            label="Email"
            type="email"
            placeholder="tania@vetclinic.cl"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            icon={<FiMail />}
            autoFocus
          />
          <Input
            label="Contraseña"
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            icon={<FiLock />}
          />
          <Button type="submit" loading={loading} className={styles.submitBtn} size="lg">
            Iniciar sesión
          </Button>
        </form>
        <p className={styles.footer}>© {new Date().getFullYear()} Tania Franulic Torres</p>
      </Card>
    </div>
  );
};

export default LoginPage;