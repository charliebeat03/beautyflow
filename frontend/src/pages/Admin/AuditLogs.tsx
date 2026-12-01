import React, { useEffect, useState } from 'react'
import { getAuditLogs } from '../../api'

export default function AuditLogs() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadLogs()
  }, [])

  const loadLogs = async () => {
    try {
      const res = await getAuditLogs(100, 0)
      setLogs(res.logs || res || [])
    } catch (err) {
      console.error('Error loading audit logs', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2>Registros de auditoría</h2>
      <div className="card">
        {loading ? (
          <div>Cargando...</div>
        ) : logs.length === 0 ? (
          <div style={{ padding: 16 }}>No hay registros de auditoría</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr className="muted"><th>When</th><th>User</th><th>Action</th><th>Detail</th></tr>
            </thead>
            <tbody>
              {logs.map((l: any) => (
                <tr key={l.id} style={{ borderTop: '1px solid #eee' }}>
                  <td>{new Date(l.created_at || l.when).toLocaleString()}</td>
                  <td>{l.nombre || l.actor_id || 'system'}</td>
                  <td>{l.accion || l.action}</td>
                  <td>{l.meta ? JSON.stringify(l.meta) : l.meta || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
