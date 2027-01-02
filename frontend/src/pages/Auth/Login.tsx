import React, { useState } from 'react'
import { login, getMe } from '../../api'
import Header from '../../components/Header'
import Form, { FormField } from '../../components/Form'
import Card from '../../components/Card'
import { useTheme } from '../../hooks/useTheme'
import { useToast } from '../../components/Toast'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { theme } = useTheme()
  const { show } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await login(email, password)
      if (result.success) {
        const session = await getMe()
        const user = session?.data?.user
        show('Sesión iniciada correctamente', 'success')
        let requested = '';
        try { requested = window.sessionStorage.getItem('beautyflow:return-to') || ''; window.sessionStorage.removeItem('beautyflow:return-to'); } catch {}
        const role = user?.rol_nombre;
        const allowedForRole = role === 'SUPERADMIN'
          ? requested.startsWith('#/admin') || requested.startsWith('#/audit')
          : role === 'PROFESIONAL'
            ? user?.perfil_id && ['#/calendar','#/services','#/catalog','#/reservations','#/profile','#/profile/edit','#/notifications'].some(path => requested.startsWith(path))
            : role === 'CLIENTE' || role === 'TESTER'
              ? (['#/favorites','#/reservations','#/notifications','#/professional-request','#/directory','#/service','#/pro/'].some(path => requested.startsWith(path)) || requested === '#/profile' || (requested.startsWith('#/profile/') && !requested.startsWith('#/profile/edit')))
              : false;
        if (role === 'SUPERADMIN') window.location.hash = allowedForRole && requested ? requested : '#/admin/dashboard'
        else if (role === 'PROFESIONAL') window.location.hash = user.perfil_id ? (allowedForRole && requested ? requested : '#/') : '#/onboarding'
        else window.location.hash = allowedForRole && requested ? requested : '#/'
      } else {
        setError(result.message || 'Error al iniciar sesión')
      }
    } catch (err: any) {
      setError(err.message || 'Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bf-auth-card">
      <div className="bf-auth-brand"><img src="/brand/beautyflow-wordmark.svg" alt="BeautyFlow"/></div><Header title="Iniciar Sesión" subtitle="Qué bueno tenerte de vuelta." />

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
            {loading ? 'Conectando...' : 'Entrar'}
          </button>
        </form>

        <p style={{textAlign:'right',margin:'12px 0 0',fontSize:13}}><a href="#/forgot-password" style={{color:theme.colors.primary,textDecoration:'none',fontWeight:600}}>¿Olvidaste tu contraseña?</a></p>
        <p style={{ textAlign: 'center', margin: '16px 0 0 0', fontSize: 13, color: theme.colors.textSecondary }}>
          ¿No tienes cuenta?{' '}
          <a
            href="#/register"
            style={{ color: theme.colors.primary, textDecoration: 'none', fontWeight: 600 }}
          >
            Regístrate
          </a>
        </p>
      </Card>
    </div>
  )
}
