import React, { useEffect, useState } from 'react';
import Header from '../../components/Header';
import Card from '../../components/Card';
import Avatar from '../../components/Avatar';
import { useTheme } from '../../hooks/useTheme';
import { useToast } from '../../components/Toast';
import { getRatings, getProfessionalStats, createRating } from '../../api';

interface Rating {
  id: string;
  puntuacion: number;
  comentario: string;
  cliente_id: string;
  nombre: string;
  apellido: string;
  foto_perfil?: string;
  created_at: string;
}

interface ProfessionalStats {
  total_ratings: number;
  average_rating: number;
  five_star: number;
  four_star: number;
  three_star: number;
  two_star: number;
  one_star: number;
}

export default function RatingsView() {
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [stats, setStats] = useState<ProfessionalStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRating, setUserRating] = useState(0);
  const [userComment, setUserComment] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const { theme } = useTheme();
  const { show } = useToast();
  const profesionalId = localStorage.getItem('profesionalId') || '';

  useEffect(() => {
    if (profesionalId) loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ratingsData, statsData] = await Promise.all([
        getRatings(profesionalId),
        getProfessionalStats(profesionalId)
      ]);
      setRatings(Array.isArray(ratingsData) ? ratingsData : ratingsData.ratings || []);
      setStats(statsData.stats || statsData || null);
    } catch (err) {
      console.error('Error loading ratings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitRating = async () => {
    if (userRating === 0) {
      show('Selecciona una puntuación','error');
      return;
    }
    
    setSubmitLoading(true);
    try {
      const reservaId = localStorage.getItem('reservaId') || '';
      await createRating({
        reserva_id: reservaId,
        profesional_id: profesionalId,
        puntuacion: userRating,
        comentario: userComment
      });
      
      setShowForm(false);
      setUserRating(0);
      setUserComment('');
      loadData();
    } catch (err) {
      console.error('Error submitting rating:', err);
      show('Error al enviar la valoración','error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const RatingStars = ({ value, onClick }: { value: number; onClick?: (val: number) => void }) => (
    <div style={{ display: 'flex', gap: 4 }}>
      {[1, 2, 3, 4, 5].map(star => (
        <span
          key={star}
          onClick={() => onClick?.(star)}
          style={{
            fontSize: 20,
            cursor: onClick ? 'pointer' : 'default',
            color: star <= value ? theme.colors.warning : theme.colors.border,
            transition: `all ${theme.transition}`
          }}
        >
          ★
        </span>
      ))}
    </div>
  );

  return (
    <div>
      <Header
        title="Valoraciones"
        subtitle="Lo que opinan nuestros clientes"
      />

      {stats && (
        <Card style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontSize: 36,
                  fontWeight: 700,
                  color: theme.colors.primary
                }}
              >
                {stats.average_rating.toFixed(1)}
              </div>
              <RatingStars value={Math.round(stats.average_rating)} />
              <p style={{ margin: '8px 0 0 0', fontSize: 12, color: theme.colors.textSecondary }}>
                {stats.total_ratings} valoraciones
              </p>
            </div>
            <div style={{ flex: 1 }}>
              {[5, 4, 3, 2, 1].map(stars => (
                <div key={stars} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 30, fontSize: 12 }}>{stars}★</div>
                  <div
                    style={{
                      height: 8,
                      flex: 1,
                      backgroundColor: theme.colors.border,
                      borderRadius: 4,
                      overflow: 'hidden'
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        backgroundColor: theme.colors.primary,
                        width: `${stats.total_ratings > 0 ? (
                          stars === 5 ? stats.five_star :
                          stars === 4 ? stats.four_star :
                          stars === 3 ? stats.three_star :
                          stars === 2 ? stats.two_star :
                          stats.one_star
                        ) / stats.total_ratings * 100 : 0}%`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          style={{
            width: '100%',
            padding: '12px 16px',
            borderRadius: 8,
            border: 'none',
            backgroundColor: theme.colors.primary,
            color: 'white',
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            marginBottom: 24,
            transition: `all ${theme.transition}`
          }}
        >
          Agregar Valoración
        </button>
      )}

      {showForm && (
        <Card style={{ marginBottom: 24 }}>
          <h3 style={{ margin: '0 0 16px 0' }}>Mi Valoración</h3>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 600 }}>
              Puntuación
            </label>
            <RatingStars value={userRating} onClick={setUserRating} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 600 }}>
              Comentario (opcional)
            </label>
            <textarea
              value={userComment}
              onChange={(e) => setUserComment(e.target.value)}
              placeholder="Cuéntanos tu experiencia..."
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 8,
                border: `1px solid ${theme.colors.border}`,
                fontSize: 14,
                fontFamily: 'inherit',
                boxSizing: 'border-box',
                minHeight: 80
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={handleSubmitRating}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: 8,
                border: 'none',
                backgroundColor: theme.colors.primary,
                color: 'white',
                cursor: 'pointer'
              }}
            >
              Enviar Valoración
            </button>
            <button
              onClick={() => setShowForm(false)}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: 8,
                border: `1px solid ${theme.colors.border}`,
                backgroundColor: 'transparent',
                cursor: 'pointer'
              }}
            >
              Cancelar
            </button>
          </div>
        </Card>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {ratings.map(rating => (
          <Card key={rating.id}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
              <Avatar
                src={rating.foto_perfil}
                initials={rating.nombre[0]}
                size="sm"
              />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <h4 style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>
                    {rating.nombre} {rating.apellido}
                  </h4>
                  <RatingStars value={rating.puntuacion} />
                </div>
                <p style={{ margin: '4px 0 0 0', fontSize: 12, color: theme.colors.textSecondary }}>
                  {new Date(rating.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            {rating.comentario && (
              <p style={{ margin: 0, fontSize: 14 }}>{rating.comentario}</p>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
