import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../api/api';
import type { Trip } from '../types';

export default function DriverDashboard() {
  const { user, logout } = useAuth();
  const [pendingTrips, setPendingTrips] = useState<Trip[]>([]);
  const [myTrips, setMyTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [pendingRes, myRes] = await Promise.all([
        api.get('/trips/pending'),
        api.get('/trips/my'),
      ]);
      setPendingTrips(pendingRes.data);
      setMyTrips(myRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAccept = async (tripId: number) => {
    try {
      await api.patch(`/trips/${tripId}/accept`);
      await fetchData();
    } catch (error) {
      console.error('Error accepting trip:', error);
    }
  };

  const activeTrip = myTrips.find(t => t.status === 'IN_PROGRESS');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <p className="text-white">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Dashboard Conductor</h1>
            <p className="text-gray-400">Bienvenido, {user?.firstName} {user?.lastName} ⭐ {user?.rating}</p>
          </div>
          <button onClick={logout} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg">
            Cerrar sesión
          </button>
        </div>

        {/* Viaje activo */}
        {activeTrip && (
          <div className="bg-blue-900/50 border border-blue-500 p-4 rounded-lg mb-6">
            <h2 className="text-white font-bold">Viaje en curso</h2>
            <p className="text-gray-300">{activeTrip.pickupAddress} → {activeTrip.dropoffAddress}</p>
            <button
              onClick={async () => {
                await api.patch(`/trips/${activeTrip.id}/complete`);
                await fetchData();
              }}
              className="mt-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg"
            >
              Completar viaje
            </button>
          </div>
        )}

        {/* Viajes disponibles */}
        <h2 className="text-xl font-semibold text-white mb-4">Viajes disponibles</h2>
        {pendingTrips.length === 0 ? (
          <p className="text-gray-400">No hay viajes disponibles.</p>
        ) : (
          <div className="space-y-4">
            {pendingTrips.map((trip) => (
              <div key={trip.id} className="bg-gray-800 p-4 rounded-lg flex justify-between items-center">
                <div>
                  <p className="text-white font-medium">{trip.pickupAddress}</p>
                  <p className="text-gray-400 text-sm">→ {trip.dropoffAddress}</p>
                  <p className="text-gray-500 text-xs">Pasajero: {trip.passenger.firstName}</p>
                </div>
                <button
                  onClick={() => handleAccept(trip.id)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                >
                  Aceptar
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Mis viajes */}
        <h2 className="text-xl font-semibold text-white mt-8 mb-4">Mis viajes</h2>
        {myTrips.length === 0 ? (
          <p className="text-gray-400">No tienes viajes aún.</p>
        ) : (
          <div className="space-y-4">
            {myTrips.map((trip) => (
              <div key={trip.id} className="bg-gray-800 p-4 rounded-lg flex justify-between items-center">
                <div>
                  <p className="text-white font-medium">{trip.pickupAddress}</p>
                  <p className="text-gray-400 text-sm">→ {trip.dropoffAddress}</p>
                  <p className="text-gray-500 text-xs">Estado: {trip.status}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}