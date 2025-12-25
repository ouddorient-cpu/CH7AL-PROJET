import React, { useEffect, useState } from 'react';
import { auth, db } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { signOut } from 'firebase/auth';

export default function Profile({ navigate }) {
  const [userProfile, setUserProfile] = useState(null);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    // Écoute en temps réel du profil utilisateur dans Firestore
    const unsubscribe = onSnapshot(doc(db, "users", user.uid), (doc) => {
      if (doc.exists()) {
        setUserProfile(doc.data());
      }
    });

    return () => unsubscribe();
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('welcome');
  };

  if (!user) return <div className="p-6 text-center">Chargement du profil...</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-gradient-to-br from-yellow-400 to-orange-400 p-6 pb-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-white">Mon Profil</h2>
          <button className="w-10 h-10 bg-white bg-opacity-30 rounded-full flex items-center justify-center text-white">
            ⚙️
          </button>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-3xl shadow-lg">
            {user.photoURL ? <img src={user.photoURL} alt="Profile" className="w-full h-full rounded-full" /> : '👤'}
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white">{user.displayName || 'Utilisateur'}</h3>
            <p className="text-white text-opacity-90">{user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white bg-opacity-20 rounded-2xl p-4 text-center backdrop-blur-sm">
            <div className="text-2xl font-bold text-white">{userProfile?.points || 0}</div>
            <div className="text-sm text-white text-opacity-90">Points</div>
          </div>
          <div className="bg-white bg-opacity-20 rounded-2xl p-4 text-center backdrop-blur-sm">
            <div className="text-2xl font-bold text-white">{userProfile?.contributionCount || 0}</div>
            <div className="text-sm text-white text-opacity-90">Prix ajoutés</div>
          </div>
          <div className="bg-white bg-opacity-20 rounded-2xl p-4 text-center backdrop-blur-sm">
            <div className="text-2xl font-bold text-white">{userProfile?.badges?.length || 0}</div>
            <div className="text-sm text-white text-opacity-90">Badges</div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-4 -mt-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h4 className="font-bold mb-4 text-gray-800">Badges obtenus</h4>
          <div className="flex flex-wrap gap-4">
            {userProfile?.badges?.includes('Contributeur') ? (
              <div className="text-center">
                <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-2">⭐</div>
                <p className="text-xs font-medium">Contributeur</p>
              </div>
            ) : (
              <p className="text-gray-400 text-sm italic">Aucun badge pour le moment. Ajoutez des prix pour en gagner !</p>
            )}
          </div>
        </div>

        <button onClick={handleLogout} className="w-full bg-red-50 text-red-600 font-bold py-4 rounded-2xl hover:bg-red-100 transition">
          Se déconnecter
        </button>
      </div>
    </div>
  );
}