import React, { useState, useEffect, useRef } from 'react';
import { Camera, ShoppingCart, MapPin, User, Home, Bookmark, Bell, Search, Plus, X, Scan, Edit3, ChevronRight, ThumbsUp } from 'lucide-react';
import { auth, db, googleProvider } from './firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, signOut, onAuthStateChanged, updateProfile } from 'firebase/auth';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { useProductRecognition } from './useProductRecognition';
import { useBarcodeScanner } from './useBarcodeScanner';
import ProductSearch from './ProductSearch';
import Profile from './Profile';
import Map from './Map';

function App() {
  const [currentPage, setCurrentPage] = useState('welcome');
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showCamera, setShowCamera] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [newProduct, setNewProduct] = useState({ name: '', price: '', shop: '', category: 'GROCERIES' });
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Custom Hooks
  const { analyzeImage, isRecognizing } = useProductRecognition();
  const { startScan, stopScan, scannedData, isScanning } = useBarcodeScanner();

  // Navigation
  const navigate = (page) => setCurrentPage(page);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentPage === 'welcome') {
        navigate('feed');
      }
    });
    return () => unsubscribe();
  }, []);

  // Products Listener
  useEffect(() => {
    const q = query(collection(db, "products"), orderBy("timestamp", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const productsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProducts(productsData);
    });
    return () => unsubscribe();
  }, []);

  // Barcode Scanner Effect
  useEffect(() => {
    if (scannedData) {
      setNewProduct(prev => ({ ...prev, name: `Produit ${scannedData}` }));
      stopScan();
      navigate('add-form');
    }
  }, [scannedData]);

  // Camera Logic
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error("Camera error:", error);
    }
  };

  const capturePhoto = async () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const imageData = canvas.toDataURL('image/jpeg');
    setCapturedImage(imageData);
    
    // Stop camera stream
    if (video.srcObject) {
      video.srcObject.getTracks().forEach(track => track.stop());
    }

    // AI Recognition
    const result = await analyzeImage(imageData);
    if (result) {
      setNewProduct({ 
        name: result.productName || '', 
        price: result.price ? result.price.toString() : '', 
        shop: '', 
        category: result.category || 'GROCERIES' 
      });
    }
    navigate('add-form');
  };

  useEffect(() => {
    if (showCamera) startCamera();
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, [showCamera]);

  // Auth Handlers
  const handleLogin = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('feed');
    } catch (error) {
      alert(error.message);
    }
  };

  const handleRegister = async (username, email, password) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: username });
      navigate('feed');
    } catch (error) {
      alert(error.message);
    }
  };

  const handleAddProduct = async () => {
    try {
      await addDoc(collection(db, "products"), {
        name: newProduct.name,
        category: newProduct.category,
        price: parseFloat(newProduct.price),
        shop: newProduct.shop || 'Inconnu',
        location: user?.displayName || 'Vous',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        timestamp: serverTimestamp(),
        image: capturedImage || '📦',
        userId: user?.uid
      });
      setNewProduct({ name: '', price: '', shop: '', category: 'GROCERIES' });
      setCapturedImage(null);
      navigate('feed');
    } catch (error) {
      alert("Erreur lors de l'ajout");
    }
  };

  // --- COMPONENTS ---

  if (currentPage === 'welcome') return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <h1 className="text-4xl font-bold mb-4">Hanouti</h1>
      <button onClick={() => navigate('login')} className="w-full bg-yellow-400 py-4 rounded-full font-bold mb-4">Se connecter</button>
      <button onClick={() => navigate('register')} className="w-full bg-white border-2 py-4 rounded-full font-bold">S'inscrire</button>
    </div>
  );

  if (currentPage === 'login') return (
    <div className="min-h-screen p-6">
      <h2 className="text-2xl font-bold mb-6">Connexion</h2>
      <input type="email" placeholder="Email" id="login-email" className="w-full p-4 mb-4 border rounded-xl" />
      <input type="password" placeholder="Mot de passe" id="login-pass" className="w-full p-4 mb-4 border rounded-xl" />
      <button onClick={() => handleLogin(document.getElementById('login-email').value, document.getElementById('login-pass').value)} className="w-full bg-yellow-400 py-4 rounded-full font-bold">Entrer</button>
      <button onClick={() => navigate('welcome')} className="mt-4 text-gray-500">Retour</button>
    </div>
  );

  if (currentPage === 'register') return (
    <div className="min-h-screen p-6">
      <h2 className="text-2xl font-bold mb-6">Inscription</h2>
      <input type="text" placeholder="Nom" id="reg-name" className="w-full p-4 mb-4 border rounded-xl" />
      <input type="email" placeholder="Email" id="reg-email" className="w-full p-4 mb-4 border rounded-xl" />
      <input type="password" placeholder="Mot de passe" id="reg-pass" className="w-full p-4 mb-4 border rounded-xl" />
      <button onClick={() => handleRegister(document.getElementById('reg-name').value, document.getElementById('reg-email').value, document.getElementById('reg-pass').value)} className="w-full bg-yellow-400 py-4 rounded-full font-bold">Créer compte</button>
      <button onClick={() => navigate('welcome')} className="mt-4 text-gray-500">Retour</button>
    </div>
  );

  if (currentPage === 'camera') return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      <div className="relative flex-1">
        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
        <canvas ref={canvasRef} className="hidden" />
        {isRecognizing && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <span className="text-white font-bold text-xl">Analyse IA...</span>
          </div>
        )}
      </div>
      <div className="p-6 bg-black flex justify-between items-center">
        <button onClick={() => { setShowCamera(false); navigate('add-method'); }} className="text-white">Annuler</button>
        <button onClick={capturePhoto} className="w-20 h-20 bg-yellow-400 rounded-full border-4 border-white"></button>
        <div className="w-10"></div>
      </div>
    </div>
  );

  if (currentPage === 'add-method') return (
    <div className="min-h-screen p-6 bg-gray-50">
      <button onClick={() => navigate('feed')}><X className="mb-6" /></button>
      <h2 className="text-2xl font-bold mb-6">Ajouter un produit</h2>
      <button onClick={() => { setShowCamera(true); navigate('camera'); }} className="w-full bg-yellow-400 p-6 rounded-3xl mb-4 flex items-center gap-4">
        <Camera /> <span className="font-bold">Prendre une photo (IA)</span>
      </button>
      <button onClick={() => { startScan(); }} className="w-full bg-white p-6 rounded-3xl mb-4 flex items-center gap-4 shadow-sm">
        <Scan /> <span className="font-bold">Scanner code-barres</span>
      </button>
      <button onClick={() => navigate('add-form')} className="w-full bg-white p-6 rounded-3xl flex items-center gap-4 shadow-sm">
        <Edit3 /> <span className="font-bold">Saisie manuelle</span>
      </button>
    </div>
  );

  if (currentPage === 'add-form') return (
    <div className="min-h-screen p-6 bg-gray-50">
      <button onClick={() => navigate('add-method')}><X className="mb-6" /></button>
      <h2 className="text-2xl font-bold mb-6">Détails du produit</h2>
      {capturedImage && <img src={capturedImage} className="w-full h-48 object-cover rounded-xl mb-4" />}
      <input 
        value={newProduct.name} 
        onChange={e => setNewProduct({...newProduct, name: e.target.value})}
        placeholder="Nom du produit" 
        className="w-full p-4 mb-4 border rounded-xl" 
      />
      <input 
        type="number"
        value={newProduct.price} 
        onChange={e => setNewProduct({...newProduct, price: e.target.value})}
        placeholder="Prix (MAD)" 
        className="w-full p-4 mb-4 border rounded-xl" 
      />
      <select 
        value={newProduct.category}
        onChange={e => setNewProduct({...newProduct, category: e.target.value})}
        className="w-full p-4 mb-4 border rounded-xl"
      >
        <option value="GROCERIES">Épicerie</option>
        <option value="DAIRY">Produits Laitiers</option>
        <option value="VEGETABLES">Fruits & Légumes</option>
        <option value="ELECTRONICS">Électronique</option>
      </select>
      <button onClick={handleAddProduct} className="w-full bg-yellow-400 py-4 rounded-full font-bold">Publier</button>
    </div>
  );

  if (currentPage === 'profile') return <Profile navigate={navigate} />;
  
  if (currentPage === 'map') return (
    <div className="h-screen flex flex-col">
      <div className="p-4 bg-white shadow z-10 flex justify-between items-center">
        <h2 className="font-bold text-xl">Carte</h2>
        <button onClick={() => navigate('feed')}><X /></button>
      </div>
      <div className="flex-1 relative">
        <Map products={products} />
      </div>
      <BottomNav currentPage={currentPage} navigate={navigate} />
    </div>
  );

  // FEED PAGE (Default)
  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white p-4 sticky top-0 z-10 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <span className="bg-yellow-400 p-1 rounded">🏪</span> Hanouti
          </h1>
          <Bell />
        </div>
        <ProductSearch />
      </div>

      <div className="p-4 space-y-4">
        {products.map(product => (
          <div key={product.id} className="bg-white p-4 rounded-3xl shadow-sm flex gap-4">
            <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center text-3xl overflow-hidden">
              {product.image?.startsWith('data:') ? <img src={product.image} className="w-full h-full object-cover" /> : product.image}
            </div>
            <div className="flex-1">
              <div className="text-xs text-gray-500 font-bold">{product.category}</div>
              <h3 className="font-bold text-lg">{product.name}</h3>
              <div className="text-sm text-gray-600">🏪 {product.shop}</div>
              <div className="text-xs text-gray-400">{product.time}</div>
            </div>
            <div className="flex flex-col justify-between items-end">
              <ThumbsUp className="w-5 h-5 text-gray-300" />
              <span className="bg-yellow-400 px-3 py-1 rounded-full font-bold text-sm">{product.price} MAD</span>
            </div>
          </div>
        ))}
      </div>

      <button 
        onClick={() => navigate('add-method')}
        className="fixed bottom-24 right-6 w-14 h-14 bg-yellow-400 rounded-full shadow-lg flex items-center justify-center z-20"
      >
        <Plus className="w-8 h-8" />
      </button>

      <BottomNav currentPage={currentPage} navigate={navigate} />
    </div>
  );
}

const BottomNav = ({ currentPage, navigate }) => (
  <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex justify-around z-30">
    <button onClick={() => navigate('feed')} className={currentPage === 'feed' ? 'text-yellow-600' : 'text-gray-400'}>
      <Home />
    </button>
    <button onClick={() => navigate('map')} className={currentPage === 'map' ? 'text-yellow-600' : 'text-gray-400'}>
      <MapPin />
    </button>
    <button onClick={() => navigate('profile')} className={currentPage === 'profile' ? 'text-yellow-600' : 'text-gray-400'}>
      <User />
    </button>
  </div>
);

export default App;
```

### 2. Create `index.css`

```diff