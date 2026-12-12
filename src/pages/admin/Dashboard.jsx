import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../../context/ContentContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { AdminError, EmptyState, SetupNotice, formatDate, formatMoney } from '../../components/admin/ui';

const EMPTY_STATS = { rooms: 0, gallery: 0, messages: 0, reservations: 0 };

export default function Dashboard() {
  const { refresh } = useContent();
  const [stats, setStats] = useState(EMPTY_STATS);
  const [messages, setMessages] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const load = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const [rooms, gallery, messagesCount, reservationsCount, lastMessages, lastReservations] =
        await Promise.all([
          supabase.from('rooms').select('*', { count: 'exact', head: true }),
          supabase.from('gallery_items').select('*', { count: 'exact', head: true }),
          supabase
            .from('contact_messages')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'nouveau'),
          supabase
            .from('reservations')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'nouvelle'),
          supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(5),
          supabase.from('reservations').select('*').order('created_at', { ascending: false }).limit(5),
        ]);

      const firstError =
        rooms.error || gallery.error || messagesCount.error || reservationsCount.error ||
        lastMessages.error || lastReservations.error;
      if (firstError) setError(firstError.message);

      setStats({
        rooms: rooms.count ?? 0,
        gallery: gallery.count ?? 0,
        messages: messagesCount.count ?? 0,
        reservations: reservationsCount.count ?? 0,
      });
      setMessages(lastMessages.data || []);
      setReservations(lastReservations.data || []);
    } catch (err) {
      setError(err.message || 'Impossible de charger les données.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    refresh();
  }, [refresh]);

  if (!isSupabaseConfigured) {
    return <SetupNotice />;
  }

  return (
    <>
      <AdminError message={error} onRetry={load} />

      <div className="stat-grid">
        <div className="stat">
          <div className="stat-icon"><i className="bi bi-door-open" aria-hidden="true" /></div>
          <div><strong>{stats.rooms}</strong><span>chambres en ligne</span></div>
        </div>
        <div className="stat">
          <div className="stat-icon"><i className="bi bi-images" aria-hidden="true" /></div>
          <div><strong>{stats.gallery}</strong><span>photos dans la galerie</span></div>
        </div>
        <div className="stat">
          <div className="stat-icon"><i className="bi bi-envelope" aria-hidden="true" /></div>
          <div><strong>{stats.messages}</strong><span>nouveaux messages</span></div>
        </div>
        <div className="stat">
          <div className="stat-icon"><i className="bi bi-calendar-check" aria-hidden="true" /></div>
          <div><strong>{stats.reservations}</strong><span>nouvelles réservations</span></div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="admin-card h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h2 className="mb-0">Derniers messages</h2>
              <Link to="/admin/messages" className="btn btn-sm btn-cch">Tout voir</Link>
            </div>
            {messages.length === 0 ? (
              <EmptyState icon="bi-envelope-open" title="Aucun message pour le moment">
                Les messages du formulaire de contact apparaîtront ici.
              </EmptyState>
            ) : (
              <div className="table-responsive">
                <table className="admin-table">
                  <thead><tr><th>Expéditeur</th><th>Sujet</th><th>Reçu</th></tr></thead>
                  <tbody>
                    {messages.map((message) => (
                      <tr key={message.id}>
                        <td>
                          <strong>{message.name}</strong>
                          <div className="small text-muted">{message.email}</div>
                        </td>
                        <td>{message.subject || '—'}</td>
                        <td className="small text-muted">{formatDate(message.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="admin-card h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h2 className="mb-0">Dernières réservations</h2>
              <Link to="/admin/reservations" className="btn btn-sm btn-cch">Tout voir</Link>
            </div>
            {reservations.length === 0 ? (
              <EmptyState icon="bi-calendar2-week" title="Aucune réservation pour le moment">
                Les demandes envoyées depuis l'accueil apparaîtront ici.
              </EmptyState>
            ) : (
              <div className="table-responsive">
                <table className="admin-table">
                  <thead><tr><th>Dates</th><th>Voyageurs</th><th>Reçu</th></tr></thead>
                  <tbody>
                    {reservations.map((reservation) => (
                      <tr key={reservation.id}>
                        <td>
                          {formatDate(reservation.check_in, false)} →{' '}
                          {formatDate(reservation.check_out, false)}
                        </td>
                        <td>
                          {reservation.adults ?? 0} adulte(s)
                          {reservation.children ? `, ${reservation.children} enfant(s)` : ''}
                        </td>
                        <td className="small text-muted">{formatDate(reservation.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="admin-card mt-4">
        <h2>Actions rapides</h2>
        <p className="sub">Les raccourcis les plus utiles au quotidien.</p>
        <div className="d-flex flex-wrap gap-2">
          <Link className="btn btn-cch" to="/admin/chambres">
            <i className="bi bi-plus-lg me-1" aria-hidden="true" /> Ajouter une chambre
          </Link>
          <Link className="btn btn-cch out" to="/admin/galerie">
            <i className="bi bi-image me-1" aria-hidden="true" /> Ajouter une photo
          </Link>
          <Link className="btn btn-cch out" to="/admin/parametres">
            <i className="bi bi-gear me-1" aria-hidden="true" /> Modifier les coordonnées
          </Link>
          {loading && <span className="small text-muted align-self-center">Mise à jour…</span>}
        </div>
      </div>
    </>
  );
}
