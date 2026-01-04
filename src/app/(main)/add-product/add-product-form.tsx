
'use client';

import { useState, useEffect, useRef, useTransition, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { identifyProduct } from '@/ai/flows/identify-product-flow';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, MapPin, X, Camera, ArrowLeft, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore } from '@/firebase';
import { addPrice } from './actions';
import { getStorage, ref as storageRef, uploadString, getDownloadURL } from 'firebase/storage';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const CameraView = ({ onCapture, onBack }: { onCapture: (dataUri: string) => void, onBack: () => void }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const [currentFacingMode, setCurrentFacingMode] = useState('environment');

    const getCameraStream = useCallback(async (facingMode: 'user' | 'environment') => {
        // Stop any existing stream
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }

        const constraints: MediaStreamConstraints = {
            video: { facingMode: { exact: facingMode } }
        };

        try {
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            setHasCameraPermission(true);
            setCurrentFacingMode(facingMode);
        } catch (error) {
            // If the exact facing mode fails, try with any video source.
            console.warn(`Could not get ${facingMode} camera, trying any camera.`);
            try {
                const anyStream = await navigator.mediaDevices.getUserMedia({ video: true });
                streamRef.current = anyStream;
                if (videoRef.current) {
                    videoRef.current.srcObject = anyStream;
                }
                setHasCameraPermission(true);
                // Determine the facing mode of the fallback stream
                const settings = anyStream.getVideoTracks()[0].getSettings();
                setCurrentFacingMode(settings.facingMode === 'user' ? 'user' : 'environment');

            } catch (finalError) {
                console.error('Error accessing any camera:', finalError);
                setHasCameraPermission(false);
            }
        }
    }, []);

    useEffect(() => {
        getCameraStream('environment'); // Attempt to open the back camera first

        return () => {
            // Stop the stream when the component unmounts
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
        };
    }, [getCameraStream]);


    const handleCaptureClick = () => {
        if (videoRef.current) {
            const canvas = document.createElement('canvas');
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg');
                onCapture(dataUrl);
            }
        }
    };
    
    const switchCamera = () => {
        const newFacingMode = currentFacingMode === 'user' ? 'environment' : 'user';
        getCameraStream(newFacingMode);
    }

    return (
         <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <Button onClick={onBack} variant="ghost" size="sm">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Retour
                    </Button>
                    <CardTitle className="text-lg">Identifier avec l'IA</CardTitle>
                    <div className="w-16"></div>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="w-full aspect-video bg-black rounded-lg overflow-hidden shadow-lg relative">
                    <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
                    {hasCameraPermission === null && (
                         <div className="absolute inset-0 flex items-center justify-center bg-black">
                            <Loader2 className="h-8 w-8 text-white animate-spin" />
                        </div>
                    )}
                </div>

                {hasCameraPermission === false && (
                    <Alert variant="destructive">
                        <AlertTitle>Accès à la caméra refusé</AlertTitle>
                        <AlertDescription>
                            Veuillez autoriser l'accès à la caméra dans les paramètres de votre navigateur pour utiliser cette fonction.
                        </AlertDescription>
                    </Alert>
                )}

                <div className="flex gap-2">
                    <Button onClick={switchCamera} variant="outline" className="w-full" disabled={!hasCameraPermission}>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Changer
                    </Button>
                    <Button onClick={handleCaptureClick} className="w-full" disabled={!hasCameraPermission}>
                        <Camera className="mr-2 h-4 w-4" />
                        Prendre la photo
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};


export function AddProductForm() {
    const { toast } = useToast();
    const router = useRouter();
    const { user } = useUser();
    const firestore = useFirestore();
    const searchParams = useSearchParams();
    const storage = firestore ? getStorage(firestore.app) : null;

    const [isSubmittingPrice, startPriceTransition] = useTransition();

    const [productName, setProductName] = useState('');
    const [price, setPrice] = useState('');
    const [storeName, setStoreName] = useState('');
    const [photoDataUri, setPhotoDataUri] = useState('');
    
    const [formErrors, setFormErrors] = useState<{productName?: string, price?: string, storeName?: string, userId?: string}>({});

    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [isIdentifying, setIsIdentifying] = useState(false);
    const [isLocating, setIsLocating] = useState(false);
    const [latitude, setLatitude] = useState<number | null>(null);
    const [longitude, setLongitude] = useState<number | null>(null);
    const [address, setAddress] = useState('');

    useEffect(() => {
        const nameParam = searchParams.get('name');
        const photoParam = searchParams.get('photoDataUri');
        if (nameParam) setProductName(nameParam);
        if (photoParam) setPhotoDataUri(photoParam);
    }, [searchParams]);


    const handleCapture = async (dataUri: string | null) => {
        if (!dataUri) {
            setIsCameraOpen(false);
            return;
        }
        setIsIdentifying(true);
        setIsCameraOpen(false);
        
        try {
            const finalDataUri = dataUri.startsWith('data:image/jpeg;base64,') 
                ? dataUri 
                : 'data:image/jpeg;base64,' + dataUri.split(',')[1];

            setPhotoDataUri(finalDataUri);
            // Suppression de l'identification automatique pour simplification
        } catch (e: any) {
            console.error("Erreur d'identification IA:", e);
            toast({
                variant: "destructive",
                title: "Erreur d'identification",
                description: e.message || "L'IA n'a pas pu identifier le produit. Remplissez les champs manuellement.",
            });
        } finally {
            setIsIdentifying(false);
        }
    };

    const uploadImage = async (dataUri: string, userId: string): Promise<string | null> => {
        if (!storage) {
            toast({ variant: 'destructive', title: 'Erreur', description: "Le service de stockage n'est pas initialisé." });
            return null;
        }
        
        try {
            const imagePath = `product-images/${Date.now()}-${userId}.jpg`;
            const imageRef = storageRef(storage, imagePath);
    
            const snapshot = await uploadString(imageRef, dataUri, 'data_url');
            const downloadURL = await getDownloadURL(snapshot.ref);
            return downloadURL;
        } catch (error: any) {
            console.error("Erreur de téléversement d'image:", error);
            if (error.code === 'storage/unauthorized') {
                 toast({
                    variant: 'destructive',
                    title: 'Erreur de permission',
                    description: "Vous n'avez pas la permission de téléverser des images. Vérifiez les règles de sécurité de Firebase Storage et la configuration CORS.",
                });
            } else {
                 toast({
                    variant: 'destructive',
                    title: 'Erreur de téléversement',
                    description: "Impossible d'enregistrer l'image du produit.",
                });
            }
            return null;
        }
    }


    const handlePriceSubmit = async (event: React.FormEvent) => {
                event.preventDefault();

                // LOG DIAGNOSTIC
                try {
                    console.log('user:', user);
                } catch (e) { console.log('user: [unserializable]'); }
                try {
                    console.log('firestore:', firestore);
                } catch (e) { console.log('firestore: [unserializable]'); }
                try {
                    console.log('photoDataUri:', photoDataUri);
                } catch (e) { console.log('photoDataUri: [unserializable]'); }

                const errors: {productName?: string, price?: string, storeName?: string, userId?: string} = {};
                if (!productName) errors.productName = "Le nom du produit est requis.";
                const parsedPrice = parseFloat(price.replace(',', '.'));
                if (!price || isNaN(parsedPrice) || parsedPrice <= 0) {
                    errors.price = "Le prix doit être un nombre positif.";
                }
                if (!storeName) errors.storeName = "Le nom du magasin est requis.";
                if (!user || !firestore) {
                    errors.userId = "Vous devez être connecté pour soumettre un prix.";
                    toast({ variant: 'destructive', title: 'Utilisateur non connecté ou base de données indisponible' });
                    return;
                }
                setFormErrors(errors);
                if (Object.keys(errors).length > 0) {
                    return;
                }

        startPriceTransition(async () => {
            try {
                let imageUrl: string | undefined | null = photoDataUri;
                if (photoDataUri && photoDataUri.startsWith('data:image')) {
                    imageUrl = await uploadImage(photoDataUri, user!.uid);
                    if (imageUrl === null) {
                        throw new Error("Le téléversement de l'image a échoué, la soumission du prix est annulée.");
                    }
                }
                // On ne garde que les champs essentiels
                const priceData = {
                    userId: user!.uid,
                    productName,
                    price: parsedPrice,
                    storeName,
                    imageUrl,
                    latitude,
                    longitude,
                    address: address || undefined,
                };
                const result = await addPrice(priceData);
                
                if (result.status === 'success') {
                    toast({
                        title: 'Succès !',
                        description: `Prix pour ${productName} ajouté avec succès ! (+10 points)`,
                        duration: 4000,
                    });
                    router.push('/dashboard');
                } else {
                    throw new Error(result.message);
                }

            } catch (error: any) {
                console.error("Erreur lors de l'ajout du prix:", error);
                const errorMessage = typeof error === 'string' 
                    ? error 
                    : error?.message || "Une erreur est survenue lors de l'ajout du prix.";
                toast({
                    variant: 'destructive',
                    title: 'Erreur de soumission',
                    description: errorMessage,
                });
            }
        });
    }

    const handleGetLocation = useCallback(() => {
        if (!navigator.geolocation) {
            toast({ variant: 'destructive', title: 'Géolocalisation non supportée par votre navigateur.' });
            return;
        }
    
        setIsLocating(true);
    
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                setLatitude(latitude);
                setLongitude(longitude);
                setAddress(`Position GPS : ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
                toast({ title: 'Localisation obtenue !' });
                setIsLocating(false);
            },
            (error) => {
                let title = 'Erreur de localisation';
                let description = "Impossible d'obtenir votre position actuelle.";
    
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        title = 'Permission refusée';
                        description = "Vous avez refusé l'accès à la géolocalisation.";
                        break;
                    case error.POSITION_UNAVAILABLE:
                        title = 'Position non disponible';
                        description = "Les informations de localisation ne sont pas disponibles.";
                        break;
                    case error.TIMEOUT:
                        title = 'Timeout';
                        description = "La demande de localisation a expiré.";
                        break;
                }
    
                toast({ variant: 'destructive', title, description });
                setIsLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    }, [toast]);
    
    const stopLocating = () => {
        setIsLocating(false);
        toast({ title: 'Recherche de localisation annulée.' });
    };

    const removeImage = () => {
        setPhotoDataUri('');
    }

    if (isCameraOpen) {
        return <CameraView onCapture={handleCapture} onBack={() => setIsCameraOpen(false)} />;
    }

  return (
    <div className="space-y-8">
        <Card className="overflow-hidden">
            <CardHeader className="text-center">
                <div className="flex justify-center mb-4">
                    <div className="p-3 bg-primary/10 rounded-full">
                        <Camera className="h-8 w-8 text-primary" />
                    </div>
                </div>
                <CardTitle className="font-headline text-3xl text-primary">Ajouter un prix</CardTitle>
                <CardDescription>
                    Ajoutez un prix pour un produit en remplissant les champs essentiels.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handlePriceSubmit} className="space-y-6">
                    {formErrors.userId && <p className="text-sm font-medium text-destructive">{formErrors.userId}</p>}
                    {photoDataUri && (
                        <div className="space-y-2">
                            <Label>Aperçu de l'image</Label>
                            <div className="relative aspect-video w-full max-w-sm mx-auto rounded-lg overflow-hidden border">
                                <Image src={photoDataUri} alt="Aperçu du produit" fill className="object-contain" sizes="50vw" />
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                    className="absolute top-2 right-2 h-8 w-8"
                                    onClick={removeImage}
                                >
                                    <X className="h-4 w-4" />
                                    <span className="sr-only">Supprimer l'image</span>
                                </Button>
                            </div>
                        </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="productName">Nom du produit</Label>
                            <Input id="productName" name="productName" placeholder="ex: Canette de Coca-Cola" value={productName} onChange={(e) => setProductName(e.target.value)} required/>
                            {formErrors.productName && <p className="text-sm font-medium text-destructive">{formErrors.productName}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="price">Prix</Label>
                            <div className="relative">
                                <Input id="price" name="price" type="text" inputMode="decimal" placeholder="0.00" value={price} onChange={e => setPrice(e.target.value)} className="pl-4 pr-12" required/>
                                <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground text-sm">
                                    DH
                                </span>
                            </div>
                            {formErrors.price && <p className="text-sm font-medium text-destructive">{formErrors.price}</p>}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="storeName">Lieu (Hanout)</Label>
                        <Input id="storeName" name="storeName" placeholder="ex: Epicerie Al Amal" value={storeName} onChange={e => setStoreName(e.target.value)} required />
                        {formErrors.storeName && <p className="text-sm font-medium text-destructive">{formErrors.storeName}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label>Localisation GPS (optionnel)</Label>
                        {address && (
                            <div className="p-3 bg-muted rounded-md text-sm">
                                {address}
                            </div>
                        )}
                        <Button
                            type="button"
                            onClick={handleGetLocation}
                            variant="outline"
                            className="w-full"
                            disabled={isLocating}
                        >
                            {isLocating ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Localisation en cours...
                                </>
                            ) : (
                                <>
                                    <MapPin className="mr-2 h-4 w-4" />
                                    Obtenir ma position
                                </>
                            )}
                        </Button>
                    </div>
                    <Button type="button" onClick={() => setIsCameraOpen(true)} size="lg" className="w-full h-auto py-4 flex-col gap-2">
                        <Camera className="h-6 w-6" />
                        <span>Prendre une photo (optionnel)</span>
                    </Button>
                    <Button type="submit" disabled={isSubmittingPrice || !user} className="w-full text-lg h-12">
                        {isSubmittingPrice ? (
                            <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Ajout en cours...
                            </>
                        ) : (
                            "Ajouter le prix"
                        )}
                    </Button>
                </form>
            </CardContent>
        </Card>
    </div>
  );
}

    