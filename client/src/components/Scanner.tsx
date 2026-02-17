import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { playBeep } from "@/lib/store";

interface ScannerProps {
  onScan: (decodedText: string) => void;
}

export function Scanner({ onScan }: ScannerProps) {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Small delay to ensure DOM is ready
    const timer = setTimeout(() => {
      if (scannerRef.current) {
        return;
      }

      try {
        const scanner = new Html5QrcodeScanner(
          "reader",
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
            showTorchButtonIfSupported: true,
            supportedScanTypes: [0, 1], // Camera and File
            formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
          },
          /* verbose= */ false
        );

        scanner.render(
          (decodedText) => {
            playBeep();
            onScan(decodedText);
            // Optional: Pause scanning after success if needed, but for now we let it keep running
            // scanner.pause(); 
          },
          (errorMessage) => {
            // parse error, ignore it.
          }
        );

        scannerRef.current = scanner;
      } catch (err) {
        console.error("Error initializing scanner", err);
        setError("Could not initialize camera. Please ensure you have given permission.");
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      if (scannerRef.current) {
        scannerRef.current.clear().catch(error => {
          console.error("Failed to clear html5-qrcode scanner", error);
        });
        scannerRef.current = null;
      }
    };
  }, [onScan]);

  return (
    <div className="w-full max-w-md mx-auto">
      {error ? (
        <div className="bg-destructive/10 text-destructive p-4 rounded-md text-center">
          {error}
        </div>
      ) : (
        <div id="reader" className="w-full bg-black rounded-lg overflow-hidden shadow-xl border border-gray-800" />
      )}
      <p className="text-center text-xs text-muted-foreground mt-2">
        Skieruj kamerę na kod QR
      </p>
    </div>
  );
}
