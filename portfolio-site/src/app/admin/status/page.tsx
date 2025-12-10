'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

interface Incident {
  id: string;
  title: string;
  startedAt: string;
  resolvedAt?: string;
  status: 'resolved' | 'maintenance' | 'ongoing' | 'outage' | 'degraded' | 'operational';
  impact: 'none' | 'minor' | 'degraded';
  services: string[];
  summary: string;
}

const statusOptions = [
  { value: 'outage', label: 'Outage', color: 'red' },
  { value: 'degraded', label: 'Degraded', color: 'yellow' },
  { value: 'operational', label: 'Operational', color: 'green' },
  { value: 'maintenance', label: 'Maintenance', color: 'blue' },
  { value: 'ongoing', label: 'Ongoing', color: 'orange' },
] as const;

const impactOptions = [
  { value: 'none', label: 'None' },
  { value: 'minor', label: 'Minor' },
  { value: 'degraded', label: 'Degraded' },
] as const;

const serviceOptions = [
  'Portfolio Site',
  'Database',
  'Media & Uploads',
  'Email & Notifications',
  'Authentication',
];

export default function AdminStatusPage() {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    services: [] as string[],
    status: 'maintenance' as const,
    impact: 'none' as const,
    windowStart: '',
    windowEnd: '',
  });

  const { data: incidents, isLoading } = useQuery<Incident[]>({
    queryKey: ['admin-incidents'],
    queryFn: async () => {
      const res = await fetch('/api/admin/status/incidents');
      if (!res.ok) throw new Error('Failed to fetch incidents');
      const data = await res.json();
      return data.incidents || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await fetch('/api/admin/status/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to create incident');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-incidents'] });
      setFormData({
        title: '',
        summary: '',
        services: [],
        status: 'maintenance',
        impact: 'none',
        windowStart: '',
        windowEnd: '',
      });
    },
  });

  const resolveMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch('/api/admin/status/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'resolve', id }),
      });
      if (!res.ok) {
        const error = await res.text();
        console.error('Resolve failed:', error);
        throw new Error(`Failed to resolve incident: ${error}`);
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-incidents'] });
    },
    onError: (error) => {
      console.error('Resolve mutation error:', error);
      alert('Failed to resolve incident. Check console for details.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.summary || formData.services.length === 0) return;
    createMutation.mutate(formData);
  };

  const handleServiceToggle = (service: string) => {
    setFormData(prev => ({
      ...prev,
      services: prev.services.includes(service)
        ? prev.services.filter(s => s !== service)
        : [...prev.services, service]
    }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'outage': return 'text-red-600 bg-red-50 border-red-200';
      case 'degraded': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'operational': return 'text-green-600 bg-green-50 border-green-200';
      case 'maintenance': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'ongoing': return 'text-orange-600 bg-orange-50 border-orange-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#2D2D2F] mb-2">Status & Maintenance</h1>
        <p className="text-[#6B6B6E]">Create and manage status updates and maintenance patches</p>
      </div>

      {/* New Incident Form */}
      <div className="bg-white rounded-2xl border border-[#E6E6E8] p-6 mb-8">
        <h2 className="text-lg font-semibold text-[#2D2D2F] mb-4">Create New Status Update</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-[#E6E6E8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]/20"
                placeholder="e.g., Database maintenance"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as any }))}
                className="w-full px-3 py-2 border border-[#E6E6E8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]/20"
              >
                {statusOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Impact</label>
              <select
                value={formData.impact}
                onChange={(e) => setFormData(prev => ({ ...prev, impact: e.target.value as any }))}
                className="w-full px-3 py-2 border border-[#E6E6E8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]/20"
              >
                {impactOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Affected Services</label>
              <div className="space-y-2">
                {serviceOptions.map(service => (
                  <label key={service} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.services.includes(service)}
                      onChange={() => handleServiceToggle(service)}
                      className="mr-2 rounded border-[#E6E6E8] text-[#2D2D2F] focus:ring-[#2D2D2F]/20"
                    />
                    <span className="text-sm text-[#2D2D2F]">{service}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Summary</label>
            <textarea
              value={formData.summary}
              onChange={(e) => setFormData(prev => ({ ...prev, summary: e.target.value }))}
              className="w-full px-3 py-2 border border-[#E6E6E8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]/20"
              rows={3}
              placeholder="Describe what happened and what users should expect..."
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Start Time (optional)</label>
              <input
                type="datetime-local"
                value={formData.windowStart}
                onChange={(e) => setFormData(prev => ({ ...prev, windowStart: e.target.value }))}
                className="w-full px-3 py-2 border border-[#E6E6E8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2D2D2F] mb-1">End Time (optional)</label>
              <input
                type="datetime-local"
                value={formData.windowEnd}
                onChange={(e) => setFormData(prev => ({ ...prev, windowEnd: e.target.value }))}
                className="w-full px-3 py-2 border border-[#E6E6E8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]/20"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="px-6 py-2 bg-[#2D2D2F] text-white rounded-lg hover:bg-[#1A1A1B] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {createMutation.isPending ? 'Creating...' : 'Create Status Update'}
            </button>
          </div>
        </form>
      </div>

      {/* Existing Incidents */}
      <div className="bg-white rounded-2xl border border-[#E6E6E8] p-6">
        <h2 className="text-lg font-semibold text-[#2D2D2F] mb-4">Status Updates History</h2>
        
        {isLoading ? (
          <div className="text-center py-8 text-[#6B6B6E]">Loading...</div>
        ) : incidents && incidents.length > 0 ? (
          <div className="space-y-4">
            {incidents.map((incident) => (
              <div key={incident.id} className="border border-[#E6E6E8] rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-medium text-[#2D2D2F]">{incident.title}</h3>
                    <p className="text-sm text-[#6B6B6E] mt-1">{incident.summary}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(incident.status)}`}>
                      {incident.status}
                    </span>
                    {incident.status !== 'resolved' && (
                      <button
                        onClick={() => resolveMutation.mutate(incident.id)}
                        disabled={resolveMutation.isPending}
                        className="text-xs text-[#2D2D2F] hover:text-[#2D2D2F]/70"
                      >
                        {resolveMutation.isPending ? 'Resolving...' : 'Mark Resolved'}
                      </button>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-4 text-xs text-[#9B9BA0]">
                  <span>Services: {incident.services.join(', ')}</span>
                  <span>Impact: {incident.impact}</span>
                  <span>Started: {new Date(incident.startedAt).toLocaleString()}</span>
                  {incident.resolvedAt && (
                    <span>Resolved: {new Date(incident.resolvedAt).toLocaleString()}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-[#6B6B6E]">
            No status updates yet. Create your first one above.
          </div>
        )}
      </div>
    </div>
  );
}
