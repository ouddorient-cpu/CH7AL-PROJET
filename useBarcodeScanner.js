import { useState } from 'react';
import { BarcodeScanner } from '@capacitor-community/barcode-scanner';

export function useBarcodeScanner() {
  const [scannedData, setScannedData] = useState(null);
  const [isScanning, setIsScanning] = useState(false);

  const startScan = async () => {
    try {
      // Check and request permission
      const status = await BarcodeScanner.checkPermission({ force: true });
      
      if (status.granted) {
        setIsScanning(true);
        setScannedData(null);

        // Make the WebView transparent so the camera is visible
        await BarcodeScanner.hideBackground();
        document.body.classList.add('qr-scanner-active');

        const result = await BarcodeScanner.startScan(); 

        if (result.hasContent) {
          setScannedData(result.content);
        }
      } else {
        alert("Permission de caméra refusée. Veuillez l'activer dans les paramètres.");
      }
    } catch (error) {
      console.error("Erreur scanner:", error);
      stopScan();
    } finally {
      stopScan();
    }
  };

  const stopScan = () => {
    BarcodeScanner.showBackground();
    BarcodeScanner.stopScan();
    document.body.classList.remove('qr-scanner-active');
    setIsScanning(false);
  };

  return { startScan, stopScan, scannedData, isScanning };
}