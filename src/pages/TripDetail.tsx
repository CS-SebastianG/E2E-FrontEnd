import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/api';
import type { Trip } from '../types';

export default function TripDetail() {
  const { id } = useParams<{ id: string }>();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const fetchTrip = async () => {
    try {
      const res = await api.get(`/trips/${id}`);
      setTrip(res.data);
    } catch (error) {
      console.error('Error fetching trip:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrip();
    const interval = setInterval(() => {
      if (trip && (trip.status === 'PENDING' || trip.status === 'IN_PROGRESS')) {
        fetchTrip();
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [id, trip?.status]);

  const handleRate = async () => {
    if (rating === 0) return;
    setSubmitting(true);
    try {
      await api.post(`/trips/${id}/rate`, { rating, comment });
      await fetchTrip();
    } catch (error) {
      console.error('Error rating trip:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <p className="text-white">Cargando...</p>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <p className="text-red-400">Viaje no encontrado</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white mb-4">
          ← Volver
        </button>
        <div className="bg-gray-800 p-6 rounded-lg">
          <h1 className="text-xl font-bold text-white mb-4">Detalle del viaje</h1>
          <div className="space-y-2 text-gray-300">
            <p><span className="text-gray-500">Estado:</span> {trip.status}</p>
            <p><span className="text-gray-500">Origen:</span> {trip.pickupAddress}</p>
            <p><span className="text-gray-500">Destino:</span> {trip.dropoffAddress}</p>
            <p><span className="text-gray-500">Solicitado:</span> {new Date(trip.requestedAt).toLocaleString()}</p>
            {trip.driver && (
              <p><span className="text-gray-500">Conductor:</span> {trip.driver.firstName} {trip.driver.lastName} (⭐ {trip.driver.rating})</p>
            )}
          </div>
          {trip.status === 'COMPLETED' && !trip.passengerRating && (
            <div className="mt-6 border-t border-gray-700 pt-4">
              <h3 className="text-white font-semibold">Calificar viaje</h3>
              <p className="text-gray-400 text-sm mb-1">
                {rating > 0 ? `Tu calificación: ${rating} de 5` : 'Elige una calificación de 1 a 5 estrellas'}
              </p>
              <div className="flex gap-2 my-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`${star} estrella${star > 1 ? 's' : ''}`}
                    className={`text-3xl leading-none transition ${star <= rating ? 'text-yellow-400' : 'text-gray-600 hover:text-gray-400'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Comentario (opcional)"
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
              />
              <button
                onClick={handleRate}
                disabled={submitting || rating === 0}
                className="w-full py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition disabled:opacity-50"
              >
                {submitting ? 'Enviando...' : 'Calificar'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}