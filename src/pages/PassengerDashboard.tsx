import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { api } from '../api/api';
import type { Trip } from '../types';

export default function PassengerDashboard() {
  const { user, logout } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const res = await api.get('/trips');
        setTrips(res.data);
      } catch (error) {
        console.error('Error fetching trips:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrips();
  }, []);

  const getStatusBadge = (status: string) => {
    const colors = {
      PENDING: 'bg-yellow-500',
      IN_PROGRESS: 'bg-blue-500',
      COMPLETED: 'bg-green-500',
    };
    return `px-2 py-1 rounded-full text-white text-xs ${colors[status as keyof typeof colors] || 'bg-gray-500'}`;
  };

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Dashboard</h1>
            <p className="text-gray-400">Bienvenido, {user?.firstName} {user?.lastName}</p>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
          >
            Cerrar sesión
          </button>
        </div>

        <button
          onClick={() => navigate('/request-trip')}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 mb-6 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition"
        >
          <span>+</span>
          <span>Solicitar viaje</span>
        </button>

        <h2 className="text-xl font-semibold text-white mb-4">Mis viajes</h2>
        {loading ? (
          <p className="text-gray-400">Cargando viajes...</p>
        ) : trips.length === 0 ? (
          <p className="text-gray-400">No tienes viajes aún.</p>
        ) : (
          <div className="space-y-4">
            {trips.map((trip) => (
              <div
                key={trip.id}
                className="bg-gray-800 p-4 rounded-lg flex justify-between items-center cursor-pointer hover:bg-gray-700 transition"
                onClick={() => navigate(`/trip/${trip.id}`)}
              >
                <div>
                  <p className="text-white font-medium">{trip.pickupAddress}</p>
                  <p className="text-gray-400 text-sm">→ {trip.dropoffAddress}</p>
                  <p className="text-gray-500 text-xs">
                    {new Date(trip.requestedAt).toLocaleString()}
                  </p>
                </div>
                <span className={getStatusBadge(trip.status)}>
                  {trip.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}