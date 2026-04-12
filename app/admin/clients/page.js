'use client';
import { useState, useEffect } from 'react';
import { adminFetch } from '@/lib/auth';
import { Search, X as XIcon } from 'lucide-react';

export default function AdminClientsPage() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState(null);
  const [clientDetail, setClientDetail] = useState(null);

  useEffect(() => {
    const params = search ? `?search=${encodeURIComponent(search)}` : '';
    adminFetch(`/api/admin/clients${params}`)
      .then(r => r.json())
      .then(d => { setClients(d.data || []); setLoading(false); });
  }, [search]);

  const showDetail = async (client) => {
    setSelectedClient(client);
    const res = await adminFetch(`/api/admin/clients/${client.id}`);
    const data = await res.json();
    setClientDetail(data.data);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-serif text-3xl text-white mb-1">Clients</h1>
        <p className="text-[#a0a0a0] text-sm">View and manage your client base</p>
      </div>

      <div className="relative max-w-sm mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a0a0a0]" />
        <input
          type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md pl-9 pr-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E]"
        />
      </div>

      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#2a2a2a]">
              <th className="text-left text-[#a0a0a0] text-xs uppercase tracking-wider px-4 py-3 font-medium">Name</th>
              <th className="text-left text-[#a0a0a0] text-xs uppercase tracking-wider px-4 py-3 font-medium">Email</th>
              <th className="text-left text-[#a0a0a0] text-xs uppercase tracking-wider px-4 py-3 font-medium">Phone</th>
              <th className="text-left text-[#a0a0a0] text-xs uppercase tracking-wider px-4 py-3 font-medium">Visits</th>
              <th className="text-left text-[#a0a0a0] text-xs uppercase tracking-wider px-4 py-3 font-medium">Last Visit</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="text-center py-8 text-[#a0a0a0]">Loading...</td></tr>
            ) : clients.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-8 text-[#a0a0a0]">No clients found</td></tr>
            ) : clients.map(c => (
              <tr key={c.id} onClick={() => showDetail(c)} className="border-b border-[#2a2a2a]/50 hover:bg-[#0a0a0a] cursor-pointer transition-colors">
                <td className="px-4 py-3 text-white text-sm">{c.first_name} {c.last_name}</td>
                <td className="px-4 py-3 text-[#a0a0a0] text-sm">{c.email}</td>
                <td className="px-4 py-3 text-[#a0a0a0] text-sm">{c.phone}</td>
                <td className="px-4 py-3 text-[#C8A97E] text-sm font-medium">{c.total_visits}</td>
                <td className="px-4 py-3 text-[#a0a0a0] text-sm">{c.last_visit || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Client Detail Modal */}
      {selectedClient && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => { setSelectedClient(null); setClientDetail(null); }}>
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg w-full max-w-lg p-6 max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-medium text-lg">{selectedClient.first_name} {selectedClient.last_name}</h3>
              <button onClick={() => { setSelectedClient(null); setClientDetail(null); }} className="text-[#a0a0a0] hover:text-white"><XIcon size={20} /></button>
            </div>
            <div className="space-y-2 text-sm mb-6">
              <p className="text-[#a0a0a0]">Email: <span className="text-white">{selectedClient.email}</span></p>
              <p className="text-[#a0a0a0]">Phone: <span className="text-white">{selectedClient.phone}</span></p>
              <p className="text-[#a0a0a0]">Total Visits: <span className="text-[#C8A97E]">{selectedClient.total_visits}</span></p>
            </div>
            <h4 className="text-white font-medium mb-3">Booking History</h4>
            {!clientDetail ? (
              <p className="text-[#a0a0a0] text-sm">Loading...</p>
            ) : clientDetail.bookings?.length === 0 ? (
              <p className="text-[#a0a0a0] text-sm">No bookings yet</p>
            ) : (
              <div className="space-y-2">
                {clientDetail.bookings?.map(b => (
                  <div key={b.id} className="flex items-center gap-3 p-3 bg-[#0a0a0a] rounded-md">
                    <div className="flex-1">
                      <p className="text-white text-sm">{b.service_name}</p>
                      <p className="text-[#a0a0a0] text-xs">{b.date} at {b.start_time} • {b.staff_name}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${b.status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-400' : b.status === 'cancelled' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'}`}>{b.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
