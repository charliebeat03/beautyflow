import React, { useState, useEffect } from 'react';
import Header from '../../components/Header';
import Card from '../../components/Card';
import Avatar from '../../components/Avatar';
import { useTheme } from '../../hooks/useTheme';
import { getProvincias, getMunicipios, getCategorias, searchProfessionals, addFavorite, removeFavorite } from '../../api';

interface Professional {
  id: string;
  usuario_id: string;
  nombre_negocio: string;
  descripcion: string;
  ubicacion: string;
  whatsapp: string;
  foto_portada?: string;
  nombre: string;
  apellido: string;
  slug?: string;
}

interface FilterOptions {
  provincia_id?: string;
  municipio_id?: string;
  categoria_id?: string;
}

export default function DirectorySearch() {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [provincias, setProvincias] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [filters, setFilters] = useState<FilterOptions>({});
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const { theme } = useTheme();

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    performSearch();
  }, [filters]);

  const loadInitialData = async () => {
    try {
      const [prov, cats] = await Promise.all([
        getProvincias(),
        getCategorias()
      ]);
      setProvincias(Array.isArray(prov) ? prov : prov.provincias || []);
      setCategorias(Array.isArray(cats) ? cats : cats.categorias || []);
    } catch (err) {
      console.error('Error loading initial data:', err);
    }
  };

  const performSearch = async () => {
    setLoading(true);
    try {
      const results = await searchProfessionals(filters);
      setProfessionals(results.professionals || results.profesionales || []);
      setTotal(results.total || 0);
    } catch (err) {
      console.error('Error searching professionals:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProvinceChange = async (provinciaId: string) => {
    setFilters({ ...filters, provincia_id: provinciaId, municipio_id: undefined });
    if (provinciaId) {
      try {
        const data = await getMunicipios(provinciaId);
        setMunicipios(Array.isArray(data) ? data : data.municipios || []);
      } catch (err) {
        console.error('Error loading municipios:', err);
      }
    }
  };

  const handleToggleFavorite = async (profesionalId: string) => {
    try {
      if (favorites.has(profesionalId)) {
        await removeFavorite(profesionalId);
        setFavorites(prev => {
          const next = new Set(prev);
          next.delete(profesionalId);
          return next;
        });
      } else {
        await addFavorite(profesionalId);
        setFavorites(prev => new Set(prev).add(profesionalId));
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  return (
    <div>
      <Header
        title="Directorio de Profesionales"
        subtitle={`${total} profesionales disponibles`}
      />

      {/* Filters */}
      <Card style={{ marginBottom: 24 }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: 16, fontWeight: 600 }}>
          Filtrar búsqueda
        </h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 12
          }}
        >
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 12, fontWeight: 600 }}>
              Provincia
            </label>
            <select
              value={filters.provincia_id || ''}
              onChange={(e) => handleProvinceChange(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 8,
                border: `1px solid ${theme.colors.border}`,
                fontSize: 13,
                boxSizing: 'border-box'
              }}
            >
              <option value="">Todas las provincias</option>
              {provincias.map((p: any) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 12, fontWeight: 600 }}>
              Municipio
            </label>
            <select
              value={filters.municipio_id || ''}
              onChange={(e) => setFilters({ ...filters, municipio_id: e.target.value })}
              disabled={!filters.provincia_id}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 8,
                border: `1px solid ${theme.colors.border}`,
                fontSize: 13,
                boxSizing: 'border-box',
                opacity: !filters.provincia_id ? 0.5 : 1
              }}
            >
              <option value="">Todos los municipios</option>
              {municipios.map((m: any) => (
                <option key={m.id} value={m.id}>
                  {m.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 12, fontWeight: 600 }}>
              Categoría
            </label>
            <select
              value={filters.categoria_id || ''}
              onChange={(e) => setFilters({ ...filters, categoria_id: e.target.value })}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 8,
                border: `1px solid ${theme.colors.border}`,
                fontSize: 13,
                boxSizing: 'border-box'
              }}
            >
              <option value="">Todas las categorías</option>
              {categorias.map((c: any) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Results */}
      {loading ? (
        <Card>
          <p style={{ textAlign: 'center', color: theme.colors.textSecondary }}>
            Buscando profesionales...
          </p>
        </Card>
      ) : professionals.length === 0 ? (
        <Card>
          <p style={{ textAlign: 'center', color: theme.colors.textSecondary }}>
            No se encontraron profesionales con esos criterios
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
          {professionals.map(prof => (
            <Card key={prof.id} hoverable>
              <div
                style={{
                  height: 120,
                  backgroundColor: theme.colors.secondary,
                  borderRadius: 8,
                  marginBottom: 12,
                  backgroundImage: prof.foto_portada ? `url(${prof.foto_portada})` : undefined,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}
              />
              <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                <Avatar
                  initials={(prof.nombre_negocio || 'N/A')[0]}
                  size="md"
                />
                <div>
                  <h4 style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>
                    {prof.nombre_negocio}
                  </h4>
                  <p style={{ margin: '4px 0 0 0', fontSize: 12, color: theme.colors.textSecondary }}>
                    {prof.nombre} {prof.apellido}
                  </p>
                </div>
              </div>
              <p style={{ margin: '0 0 12px 0', fontSize: 12, color: theme.colors.textSecondary }}>
                {prof.descripcion}
              </p>
              <p style={{ margin: '0 0 12px 0', fontSize: 12 }}>
                📍 {prof.ubicacion}
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => window.location.hash = prof.slug ? `#/pro/${encodeURIComponent(prof.slug)}` : `#/profile/${prof.id}`}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: 8,
                    border: 'none',
                    backgroundColor: theme.colors.primary,
                    color: 'white',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Ver Perfil
                </button>
                <button
                  onClick={() => handleToggleFavorite(prof.id)}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: 8,
                    border: `1px solid ${theme.colors.border}`,
                    backgroundColor: favorites.has(prof.id) ? theme.colors.error + '20' : 'transparent',
                    color: favorites.has(prof.id) ? theme.colors.error : theme.colors.textPrimary,
                    fontSize: 12,
                    cursor: 'pointer',
                    fontWeight: 600
                  }}
                >
                  {favorites.has(prof.id) ? '❤️' : '🤍'}
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
