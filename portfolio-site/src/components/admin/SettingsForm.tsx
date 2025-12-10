'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface SocialLink {
  name: string;
  url: string;
  icon: string;
}

interface MediaAsset {
  id: number;
  originalPath: string;
}

interface SiteProfile {
  id: number;
  heroTitle: string;
  heroSubtitle: string;
  bio: string;
  contactEmail: string;
  contactPhone: string | null;
  location: string | null;
  socials: SocialLink[];
  logoAssetId: number | null;
  profileAssetId: number | null;
  logoAsset: MediaAsset | null;
  profileAsset: MediaAsset | null;
  theme: {
    mode: string;
    primaryColor: string;
    accentColor: string;
  };
}

export default function SettingsForm() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'general' | 'contact' | 'socials' | 'theme'>('general');
  const [formData, setFormData] = useState<Partial<SiteProfile>>({});

  const { data: profile, isLoading } = useQuery<SiteProfile>({
    queryKey: ['settings'],
    queryFn: async () => {
      const res = await fetch('/api/admin/settings');
      if (!res.ok) throw new Error('Failed to fetch settings');
      return res.json();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<SiteProfile>) => {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Update failed');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      alert('Settings saved successfully!');
    },
  });

  // Initialize form data when profile loads
  if (profile && Object.keys(formData).length === 0) {
    setFormData(profile);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  if (isLoading) return <div className="p-8 text-center">Loading settings...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#2D2D2F]">Site Settings</h1>
        <button
          onClick={handleSubmit}
          className="px-6 py-2 bg-[#2D2D2F] text-white rounded-xl font-medium hover:bg-[#1A1A1B] transition-colors"
        >
          Save Changes
        </button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-[#E6E6E8] p-1 rounded-xl mb-6 w-fit">
        {[
          { id: 'general', label: 'General' },
          { id: 'contact', label: 'Contact Page' },
          { id: 'socials', label: 'Social Links' },
          { id: 'theme', label: 'Theme' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-white text-[#2D2D2F] shadow-sm'
                : 'text-[#6B6B6E] hover:text-[#2D2D2F]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[#E6E6E8] p-6">
        {activeTab === 'general' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Hero Title</label>
                <input
                  type="text"
                  value={formData.heroTitle || ''}
                  onChange={(e) => setFormData({ ...formData, heroTitle: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Hero Subtitle</label>
                <input
                  type="text"
                  value={formData.heroSubtitle || ''}
                  onChange={(e) => setFormData({ ...formData, heroSubtitle: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Bio</label>
              <textarea
                value={formData.bio || ''}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl"
                rows={4}
              />
            </div>
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="space-y-6">
            <p className="text-sm text-[#6B6B6E] mb-4">
              Configure the contact information displayed on your Contact page.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Contact Email</label>
                <input
                  type="email"
                  value={formData.contactEmail || ''}
                  onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl"
                  placeholder="your@email.com"
                />
                <p className="text-xs text-[#6B6B6E] mt-1">This email will be displayed on the contact page.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Phone Number</label>
                <input
                  type="text"
                  value={formData.contactPhone || ''}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl"
                  placeholder="+1 (555) 123-4567"
                />
                <p className="text-xs text-[#6B6B6E] mt-1">Leave empty to hide phone on contact page.</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Location</label>
              <input
                type="text"
                value={formData.location || ''}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl"
                placeholder="City, Country"
              />
              <p className="text-xs text-[#6B6B6E] mt-1">Your location displayed on the contact page.</p>
            </div>
          </div>
        )}

        {activeTab === 'socials' && (
          <div className="space-y-4">
            {(formData.socials || []).map((social, index) => (
              <div key={index} className="flex gap-4 items-start">
                <div className="flex-1">
                  <input
                    type="text"
                    value={social.name}
                    onChange={(e) => {
                      const newSocials = [...(formData.socials || [])];
                      newSocials[index].name = e.target.value;
                      setFormData({ ...formData, socials: newSocials });
                    }}
                    className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl mb-2"
                    placeholder="Platform Name"
                  />
                  <input
                    type="text"
                    value={social.url}
                    onChange={(e) => {
                      const newSocials = [...(formData.socials || [])];
                      newSocials[index].url = e.target.value;
                      setFormData({ ...formData, socials: newSocials });
                    }}
                    className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl"
                    placeholder="URL"
                  />
                </div>
                <button
                  onClick={() => {
                    const newSocials = [...(formData.socials || [])];
                    newSocials.splice(index, 1);
                    setFormData({ ...formData, socials: newSocials });
                  }}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              onClick={() => {
                setFormData({
                  ...formData,
                  socials: [...(formData.socials || []), { name: '', url: '', icon: 'link' }]
                });
              }}
              className="text-sm font-medium text-[#2D2D2F] hover:underline"
            >
              + Add Social Link
            </button>
          </div>
        )}

        {activeTab === 'theme' && (
          <div className="space-y-6">
            <p className="text-sm text-[#6B6B6E]">Theme settings allow you to customize the primary colors and images of your portfolio.</p>
            
            {/* Profile Picture Upload */}
            <div className="border-b border-[#E6E6E8] pb-6 mb-6">
              <label className="block text-sm font-medium text-[#2D2D2F] mb-2">Profile Picture</label>
              <p className="text-xs text-[#6B6B6E] mb-3">This image appears on your About page.</p>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-[#F7F7F8] rounded-full overflow-hidden flex items-center justify-center border border-[#D4D4D6]">
                  {profile?.profileAsset ? (
                    <img 
                      src={profile.profileAsset.originalPath} 
                      alt="Profile" 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <svg className="w-8 h-8 text-[#6B6B6E]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  )}
                </div>
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      if (e.target.files?.[0]) {
                        const file = e.target.files[0];
                        const formDataUpload = new FormData();
                        formDataUpload.append('file', file);
                        formDataUpload.append('label', 'profile_picture');
                        
                        try {
                          const res = await fetch('/api/admin/media', {
                            method: 'POST',
                            body: formDataUpload,
                          });
                          const data = await res.json();
                          if (data.success) {
                            setFormData({ ...formData, profileAssetId: data.asset.id });
                            // Immediately save to update the profile
                            updateMutation.mutate({ ...formData, profileAssetId: data.asset.id });
                          }
                        } catch (err) {
                          console.error('Upload failed', err);
                        }
                      }
                    }}
                    className="block w-full text-sm text-[#6B6B6E] file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-[#2D2D2F] file:text-white hover:file:bg-[#1A1A1B]"
                  />
                  <p className="text-xs text-[#6B6B6E] mt-1">Recommended: Square image, at least 400x400px</p>
                </div>
              </div>
            </div>
            
            {/* Logo Upload */}
            <div className="border-b border-[#E6E6E8] pb-6 mb-6">
              <label className="block text-sm font-medium text-[#2D2D2F] mb-2">Site Logo</label>
              <p className="text-xs text-[#6B6B6E] mb-3">This logo appears in the navigation bar.</p>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-[#F7F7F8] rounded-xl overflow-hidden flex items-center justify-center border border-[#D4D4D6]">
                  {profile?.logoAsset ? (
                    <img 
                      src={profile.logoAsset.originalPath}
                      alt="Logo" 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <span className="text-xs text-[#6B6B6E]">No Logo</span>
                  )}
                </div>
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      if (e.target.files?.[0]) {
                        const file = e.target.files[0];
                        const formDataUpload = new FormData();
                        formDataUpload.append('file', file);
                        formDataUpload.append('label', 'site_logo');
                        
                        try {
                          const res = await fetch('/api/admin/media', {
                            method: 'POST',
                            body: formDataUpload,
                          });
                          const data = await res.json();
                          if (data.success) {
                            setFormData({ ...formData, logoAssetId: data.asset.id });
                            // Immediately save to update the profile
                            updateMutation.mutate({ ...formData, logoAssetId: data.asset.id });
                          }
                        } catch (err) {
                          console.error('Upload failed', err);
                        }
                      }
                    }}
                    className="block w-full text-sm text-[#6B6B6E] file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-[#2D2D2F] file:text-white hover:file:bg-[#1A1A1B]"
                  />
                  <p className="text-xs text-[#6B6B6E] mt-1">Recommended: 512x512px PNG or SVG</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Primary Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={formData.theme?.primaryColor || '#2D2D2F'}
                    onChange={(e) => setFormData({
                      ...formData,
                      theme: { ...formData.theme!, primaryColor: e.target.value }
                    })}
                    className="h-10 w-10 rounded-lg border border-[#D4D4D6] p-1"
                  />
                  <input
                    type="text"
                    value={formData.theme?.primaryColor || ''}
                    readOnly
                    className="flex-1 px-4 py-2 border border-[#D4D4D6] rounded-xl bg-gray-50"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Accent Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={formData.theme?.accentColor || '#E6E6E8'}
                    onChange={(e) => setFormData({
                      ...formData,
                      theme: { ...formData.theme!, accentColor: e.target.value }
                    })}
                    className="h-10 w-10 rounded-lg border border-[#D4D4D6] p-1"
                  />
                  <input
                    type="text"
                    value={formData.theme?.accentColor || ''}
                    readOnly
                    className="flex-1 px-4 py-2 border border-[#D4D4D6] rounded-xl bg-gray-50"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
