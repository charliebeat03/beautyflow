import React, { useEffect, useState } from 'react';
import Icon from '../../components/Icon';
import { getMyFavorites, removeFavorite } from '../../api';
import { useToast } from '../../components/Toast';
import PageHeader from '../../components/ui/PageHeader';
import StatePanel from '../../components/ui/StatePanel';
import hero from '../../assets/hero/hero-home.webp';

interface Favorite {
  id: string;
  perfil_id: string;
  created_at: string;
  nombre_negocio: string;
  descripcion?: string;
  ubicacion?: string;
  municipio_nombre?: string;
  provincia_nombre?: string;
  foto_portada?: string;
  slug?: string;
  categoria_nombre?: string;
}

export default function FavoritesList() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removing, setRemoving] = useState('');
  const { show } = useToast();

  async function loadFavorites() {
    setLoading(true);
    setError('');
    try {
      const data = await getMyFavorites();
      setFavorites(Array.isArray(data) ? data : data?.favoritos || []);
    } catch (reason: any) {
      setError(reason?.message || 'No se pudieron cargar tus favoritos.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadFavorites(); }, []);

  async function handleRemoveFavorite(favorite: Favorite) {
    setRemoving(favorite.id);
    try {
      await removeFavorite(favorite.perfil_id);
      setFavorites(current => current.filter(item => item.id !== favorite.id));
      show('Profesional eliminado de tus favoritos.', 'success');
    } catch (reason: any) {
      show(reason?.message || 'No se pudo eliminar el favorito.', 'error');
    } finally {
      setRemoving('');
    }
  }

  return (
    <div className="bf-page bf-favorites-page">
      <PageHeader
        eyebrow="TU COLECCIÓN"
        title="Mis favoritos"
        description="Tus profesionales guardados, listos para cuando quieras reservar."
        action={{ label: 'Explorar profesionales', href: '#/directory', variant: 'secondary' }}
      />
      {loading ? <StatePanel kind="loading" title="Cargando tus favoritos" /> :
        error ? <StatePanel kind="error" title="No pudimos abrir tus favoritos" description={error} actionLabel="Reintentar" onAction={loadFavorites} /> :
        favorites.length === 0 ? <StatePanel title="Tu lista está esperando su primer favorito" description="Explora BeautyFlow y guarda los estudios que te gustaría visitar." actionLabel="Descubrir profesionales" onAction={() => { window.location.hash = '#/directory'; }} /> :
        <div className="bf-favorites-grid">
          {favorites.map(favorite => {
            const profileUrl = favorite.slug ? '#/pro/' + encodeURIComponent(favorite.slug) : '#/profile/' + favorite.perfil_id;
            const location = [favorite.municipio_nombre, favorite.provincia_nombre].filter(Boolean).join(', ') || favorite.ubicacion || 'Ubicación no indicada';
            return (
              <article className="bf-favorite-card" key={favorite.id}>
                <a className="bf-favorite-image" href={profileUrl}>
                  <img src={favorite.foto_portada || hero} alt={favorite.nombre_negocio || 'Profesional de belleza'} loading="lazy" />
                  <span><Icon name="heart" size={15}/></span>
                </a>
                <div className="bf-favorite-body">
                  <div className="bf-favorite-meta">
                    <span>{favorite.categoria_nombre || 'Belleza y bienestar'}</span>
                    <span><Icon name="mapPin" size={12}/>{location}</span>
                  </div>
                  <h2><a href={profileUrl}>{favorite.nombre_negocio || 'Profesional de belleza'}</a></h2>
                  <p>{favorite.descripcion || 'Descubre sus servicios, trabajos y disponibilidad.'}</p>
                  <div className="bf-favorite-actions">
                    <a className="bf-button bf-button-primary" href={profileUrl}>Ver perfil <Icon name="arrowUpRight" size={14}/></a>
                    <button className="bf-button bf-button-secondary" disabled={removing === favorite.id} onClick={() => handleRemoveFavorite(favorite)} aria-label={'Quitar ' + favorite.nombre_negocio + ' de favoritos'}>
                      <Icon name="heartOff" size={14}/>{removing === favorite.id ? 'Quitando…' : 'Quitar'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      }
    </div>
  );
}
