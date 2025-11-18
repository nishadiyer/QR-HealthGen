import { createClient } from '../../../lib/supabase/server';
import { notFound } from 'next/navigation';

interface ProfileViewProps {
  name: string;
  age: number | null;
  blood_group: string | null;
  allergies: string | null;
  medications: string | null;
  conditions: string | null;
  emergency_contact: string | null;
  show_allergies: boolean;
  show_medications: boolean;
  show_contact: boolean;
}

function ProfileField({ label, value, show = true }: { label: string; value: string | number | null; show?: boolean }) {
  if (!show || !value) return null;
  
  return (
    <div className="mb-6">
      <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">{label}</h3>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}

export default async function QRProfilePage({ params }: { params: { qr_id: string } }) {
  const supabase = createClient();
  
  // Fetch the profile using the QR ID
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('qr_id', params.qr_id)
    .single();

  if (error || !profile) {
    return notFound();
  }

  // Extract the profile data with default values
  const {
    name,
    age,
    blood_group,
    allergies,
    medications,
    conditions,
    emergency_contact,
    show_allergies = true,
    show_medications = true,
    show_contact = true,
  } = profile as unknown as ProfileViewProps;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow-xl rounded-lg overflow-hidden">
          {/* Header */}
          <div className="bg-blue-700 px-6 py-8 text-white">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-4xl font-bold">{name}</h1>
                {age && <p className="text-xl mt-2">{age} years</p>}
              </div>
              {blood_group && (
                <div className="bg-red-600 text-white text-2xl font-bold px-4 py-2 rounded-full">
                  {blood_group}
                </div>
              )}
            </div>
          </div>

          {/* Medical Information */}
          <div className="px-6 py-8 space-y-6">
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Medical Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <ProfileField 
                  label="Blood Group" 
                  value={blood_group} 
                />
                
                <ProfileField 
                  label="Medical Conditions" 
                  value={conditions} 
                />
                
                <ProfileField 
                  label="Allergies" 
                  value={allergies} 
                  show={show_allergies}
                />
                
                <ProfileField 
                  label="Medications" 
                  value={medications} 
                  show={show_medications}
                />
              </div>
            </div>

            {/* Emergency Contact */}
            <ProfileField 
              label="Emergency Contact" 
              value={emergency_contact} 
              show={show_contact}
            />
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
            <p className="text-sm text-gray-500 text-center">
              This information is provided for emergency medical purposes.
              Last updated: {new Date(profile.updated_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
