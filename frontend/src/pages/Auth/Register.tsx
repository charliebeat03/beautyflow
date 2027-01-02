import React, { useState } from 'react'
import { register } from '../../api'
import Header from '../../components/Header'
import Form, { FormField } from '../../components/Form'
import Card from '../../components/Card'
import { useTheme } from '../../hooks/useTheme'
import { useToast } from '../../components/Toast'

export default function Register() {
  const [accountType, setAccountType] = useState<'CLIENTE' | 'PROFESIONAL'>('CLIENTE')
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { theme } = useTheme()
  const { show } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden')
      return
    }

    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres')
      return
    }

    setLoading(true)

    try {
      const result = await register(nombre, email, password, accountType)
      if (result.success) {
        show(accountType === 'PROFESIONAL' ? 'Cuenta profesional creada. Completa tu espacio de trabajo.' : 'Cuenta creada correctamente', 'success')
        window.location.hash = accountType === 'PROFESIONAL' ? '#/onboarding' : '#/'
      } else {
        setError(result.message || 'Error al registrarse')
      }
    } catch (err: any) {
      setError(err.message || 'Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bf-auth-card">
      <div className="bf-auth-brand"><img src="/brand/beautyflow-wordmark.svg" alt="BeautyFlow"/></div><Header title="Crear Cuenta" subtitle="Comienza a organizar tu experiencia de belleza." />

      <Card style={{ padding: 24 }}>
        {error && (
          <div
            style={{
              padding: 12,
              borderRadius: 8,
              backgroundColor: theme.colors.error + '20',
              color: theme.colors.error,
              marginBottom: 16,
              fontSize: 13
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <fieldset className="bf-register-role" disabled={loading}>
            <legend>¿Cómo quieres usar BeautyFlow?</legend>
            <label className={accountType === 'CLIENTE' ? 'selected' : ''}>
              <input type="radio" name="accountType" value="CLIENTE" checked={accountType === 'CLIENTE'} onChange={() => setAccountType('CLIENTE')} />
              <span><strong>Quiero reservar</strong><small>Descubrir profesionales y organizar mis citas.</small></span>
            </label>
            <label className={accountType === 'PROFESIONAL' ? 'selected' : ''}>
              <input type="radio" name="accountType" value="PROFESIONAL" checked={accountType === 'PROFESIONAL'} onChange={() => setAccountType('PROFESIONAL')} />
              <span><strong>Ofrezco servicios</strong><small>Solicitar un espacio profesional en BeautyFlow.</small></span>
            </label>
            {accountType === 'PROFESIONAL' && <p>Podrás completar tu perfil, servicios y agenda desde el primer momento. Tu perfil público aparecerá cuando el equipo lo apruebe.</p>}
          </fieldset>
          <FormField
            label="Nombre"
            type="text"
            placeholder="Tu nombre"
            value={nombre}
            onChange={setNombre}
            required
            disabled={loading}
          />
          <FormField
            label="Email"
            type="email"
            placeholder="tu@email.com"
            value={email}
            onChange={setEmail}
            required
            disabled={loading}
          />
          <FormField
            label="Contraseña"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={setPassword}
            required
            disabled={loading}
          />
          <FormField
            label="Confirmar Contraseña"
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={setConfirmPassword}
            required
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: 8,
              border: 'none',
              backgroundColor: theme.colors.primary,
              color: 'white',
              fontSize: 14,
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: `all ${theme.transition}`,
              opacity: loading ? 0.6 : 1
            }}
          >
            {loading ? 'Registrando...' : accountType === 'PROFESIONAL' ? 'Continuar con mi solicitud' : 'Crear Cuenta'}
          </button>
        </form>

        <p style={{ textAlign: 'center', margin: '16px 0 0 0', fontSize: 13, color: theme.colors.textSecondary }}>
          ¿Ya tienes cuenta?{' '}
          <a
            href="#/login"
            style={{ color: theme.colors.primary, textDecoration: 'none', fontWeight: 600 }}
          >
            Inicia sesión
          </a>
        </p>
      </Card>
    </div>
  )
}
