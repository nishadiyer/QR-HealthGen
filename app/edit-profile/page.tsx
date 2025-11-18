'use client';

import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';

type Profile = {
  id?: string;
  name: string;
  age: number | null;
  blood_group: string;
  allergies: string;
  medications: string;
  conditions: string;
  emergency_contact: string;
  notes: string;
  user_id: string;
  qr_id?: string;
};

export default function EditProfile() {
  const supabase = createClientComponentClient();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>({
    name: '',
    age: null,
    blood_group: '',
    allergies: '',
    medications: '',
    conditions: '',
    emergency_contact: '',
    notes: '',
    user_id: '',
    qr_id: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!profile.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (profile.age && (profile.age < 0 || profile.age > 120)) {
      newErrors.age = 'Please enter a valid age';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          router.push('/login');
          return;
        }

        // Check if profile exists
        const { data: profileData, error: fetchError } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (fetchError && fetchError.code !== 'PGRST116') { // PGRST116 is "no rows returned"
          throw fetchError;
        }

        if (profileData) {
          setProfile(profileData);
        } else {
          // Create empty profile if it doesn't exist
          const { data: newProfile, error: createError } = await supabase
            .from('profiles')
            .insert([{ user_id: user.id }])
            .select()
            .single();

          if (createError) throw createError;
          if (newProfile) setProfile(newProfile);
        }
      } catch (error) {
        console.error('Error:', error);
        alert('Error loading profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router, supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }
    
    setSaving(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push('/login');
        return;
      }

      // Generate a QR ID if it doesn't exist
      let qrId = profile.qr_id;
      if (!qrId) {
        qrId = [...Array(12)].map(() => Math.random().toString(36)[2]).join('');
      }

      const updates = {
        ...profile,
        user_id: user.id,
        qr_id: qrId,
        updated_at: new Date().toISOString(),
      };

      // If this is a new profile (no qr_id), generate one
      if (!updates.qr_id) {
        // Generate a URL-safe nanoid
        const { nanoid } = await import('nanoid');
        updates.qr_id = nanoid(10); // 10 characters should be sufficient
      }

      const { error } = profile.id
        ? await supabase
            .from('profiles')
            .update(updates)
            .eq('id', profile.id)
        : await supabase
            .from('profiles')
            .insert(updates);

      if (error) throw error;

      toast.success('Profile saved successfully!');
      router.push('/dashboard');
    } catch (error: unknown) {
      console.error('Error saving profile:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error saving profile';
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h1 className="text-2xl font-semibold text-gray-900">Edit Health Profile</h1>
          <p className="mt-1 text-sm text-gray-500">Update your health information that will be accessible via your QR code.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
            <div className="sm:col-span-3">
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="mt-1">
                <input
                  type="text"
                  id="name"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className={`block w-full rounded-md shadow-sm ${errors.name ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'} sm:text-sm`}
                  required
                />
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
              </div>
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="age" className="block text-sm font-medium text-gray-700">
                Age
              </label>
              <div className="mt-1">
                <input
                  type="number"
                  id="age"
                  min="0"
                  max="120"
                  value={profile.age || ''}
                  onChange={(e) => setProfile({ ...profile, age: e.target.value ? parseInt(e.target.value) : null })}
                  className={`block w-full rounded-md shadow-sm ${errors.age ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'} sm:text-sm`}
                />
                {errors.age && <p className="mt-1 text-sm text-red-600">{errors.age}</p>}
              </div>
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="blood_group" className="block text-sm font-medium text-gray-700">
                Blood Group
              </label>
              <div className="mt-1">
                <select
                  id="blood_group"
                  value={profile.blood_group}
                  onChange={(e) => setProfile({ ...profile, blood_group: e.target.value })}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                >
                  <option value="">Select blood group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>
            </div>

            <div className="sm:col-span-6">
              <label htmlFor="allergies" className="block text-sm font-medium text-gray-700">
                Allergies
              </label>
              <div className="mt-1">
                <textarea
                  id="allergies"
                  rows={3}
                  value={profile.allergies || ''}
                  onChange={(e) => setProfile({ ...profile, allergies: e.target.value })}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  placeholder="List any allergies you have..."
                />
              </div>
            </div>

            <div className="sm:col-span-6">
              <label htmlFor="medications" className="block text-sm font-medium text-gray-700">
                Current Medications
              </label>
              <div className="mt-1">
                <textarea
                  id="medications"
                  rows={3}
                  value={profile.medications || ''}
                  onChange={(e) => setProfile({ ...profile, medications: e.target.value })}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  placeholder="List any current medications..."
                />
              </div>
            </div>

            <div className="sm:col-span-6">
              <label htmlFor="conditions" className="block text-sm font-medium text-gray-700">
                Medical Conditions
              </label>
              <div className="mt-1">
                <textarea
                  id="conditions"
                  rows={3}
                  value={profile.conditions || ''}
                  onChange={(e) => setProfile({ ...profile, conditions: e.target.value })}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  placeholder="List any medical conditions..."
                />
              </div>
            </div>

            <div className="sm:col-span-6">
              <label htmlFor="emergency_contact" className="block text-sm font-medium text-gray-700">
                Emergency Contact Information
              </label>
              <div className="mt-1">
                <textarea
                  id="emergency_contact"
                  rows={2}
                  value={profile.emergency_contact || ''}
                  onChange={(e) => setProfile({ ...profile, emergency_contact: e.target.value })}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  placeholder="Name and phone number of emergency contact..."
                />
              </div>
            </div>

            <div className="sm:col-span-6">
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                Additional Notes
              </label>
              <div className="mt-1">
                <textarea
                  id="notes"
                  rows={3}
                  value={profile.notes || ''}
                  onChange={(e) => setProfile({ ...profile, notes: e.target.value })}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  placeholder="Any other important medical information..."
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => router.push('/dashboard')}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
