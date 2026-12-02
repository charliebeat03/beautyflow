import React, { useEffect, useState } from 'react';
import Header from '../../components/Header';
import Card from '../../components/Card';
import Avatar from '../../components/Avatar';
import { useTheme } from '../../hooks/useTheme';
import { getMyFavorites, removeFavorite } from '../../api';

interface Favorite {
  id: string;
  perfil_id: string;
  usuario_id: string;
  created_at: string;
  nombre_negocio: string;
  descripcion: string;
  ubicacion?: string;
  municipio_nombre?: string;
  provincia_nombre?: string;
  foto_portada?: string;
  slug?: string;
}

export default function FavoritesList() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      const data = await getMyFavorites();
      setFavorites(Array.isArray(data) ? data : data.favoritos || []);
    } catch (err) {
      console.error('Error loading favorites:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (favoriteId: string, perfilId: string) => {
    try {
      await removeFavorite(perfilId);
      setFavorites(favorites.filter(f => f.id !== favoriteId));
    } catch (err) {
      console.error('Error removing favorite:', err);
    }
  };

  return (
    <div>
      <Header
        title="Mis Favoritos"
        subtitle="Profesionales guardados"
      />

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <p>Cargando...</p>
        </div>
      ) : favorites.length === 0 ? (
        <Card>
          <p style={{ textAlign: 'center', color: theme.colors.textSecondary }}>
            No tienes profesionales guardados aún
          </p>
        </Card>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 16
          }}
        >
          {favorites.map(favorite => (
            <Card key={favorite.id} hoverable>
              <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                <Avatar
                  src={favorite.foto_portada}
                  initials={(favorite.nombre_negocio || 'N/A')[0]}
                  size="lg"
                />
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: 16, fontWeight: 600 }}>
                    {favorite.nombre_negocio}
                  </h3>
                  <p style={{ margin: 0, fontSize: 12, color: theme.colors.textSecondary }}>
                    {[favorite.municipio_nombre, favorite.provincia_nombre].filter(Boolean).join(', ') || favorite.ubicacion || 'Ubicación no indicada'}
                  </p>
                </div>
              </div>
              <p style={{ margin: '0 0 12px 0', fontSize: 14, color: theme.colors.textSecondary }}>
                {favorite.descripcion}
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => { window.location.hash = favorite.slug ? `#/pro/${encodeURIComponent(favorite.slug)}` : `#/profile/${favorite.perfil_id}`; }}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: `1px solid ${theme.colors.border}`,
                    backgroundColor: 'transparent',
                    color: theme.colors.textPrimary,
                    fontSize: 12,
                    cursor: 'pointer',
                    transition: `all ${theme.transition}`
                  }}
                >
                  Ver Perfil
                </button>
                <button
                  onClick={() => handleRemoveFavorite(favorite.id, favorite.perfil_id)}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: 'none',
                    backgroundColor: theme.colors.error,
                    color: 'white',
                    fontSize: 12,
                    cursor: 'pointer',
                    transition: `all ${theme.transition}`
                  }}
                >
                  Remover
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
