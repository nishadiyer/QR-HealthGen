'use client';

import { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download } from 'lucide-react';

interface QRCodeDisplayProps {
  qrId: string;
  size?: number;
  level?: 'L' | 'M' | 'Q' | 'H';
  includeMargin?: boolean;
}

export default function QRCodeDisplay({ 
  qrId, 
  size = 200, 
  level = 'H',
  includeMargin = false
}: QRCodeDisplayProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);
  
  // Generate the URL that will be encoded in the QR code
  const qrValue = `https://your-domain.com/q/${qrId}`;
  
  const handleDownload = () => {
    if (!qrRef.current) return;
    
    setIsDownloading(true);
    
    try {
      // Get the SVG element
      const svg = qrRef.current.querySelector('svg');
      if (!svg) return;
      
      // Convert SVG to data URL
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svg);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) return;
      
      // Set canvas size
      canvas.width = size + (includeMargin ? 40 : 0);
      canvas.height = size + (includeMargin ? 40 : 0);
      
      // Create a temporary image to render the SVG
      const img = new Image();
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      
      img.onload = () => {
        try {
          // Draw the image on canvas
          ctx.fillStyle = 'white';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, size, size);
          
          // Create download link
          const pngFile = canvas.toDataURL('image/png');
          const downloadLink = document.createElement('a');
          downloadLink.download = `health-qr-${qrId}.png`;
          downloadLink.href = pngFile;
          document.body.appendChild(downloadLink);
          downloadLink.click();
          document.body.removeChild(downloadLink);
          URL.revokeObjectURL(url);
        } catch (error) {
          console.error('Error generating PNG:', error);
        } finally {
          setIsDownloading(false);
        }
      };
      
      img.onerror = () => {
        console.error('Error loading SVG image');
        setIsDownloading(false);
      };
      
      img.src = url;
    } catch (error) {
      console.error('Error downloading QR code:', error);
      setIsDownloading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div 
        ref={qrRef}
        className="p-4 bg-white rounded-lg shadow-md"
        style={{
          width: size + (includeMargin ? 40 : 0),
          height: size + (includeMargin ? 40 : 0),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <QRCodeSVG
          value={qrValue}
          size={size}
          level={level}
          includeMargin={includeMargin}
          bgColor="#ffffff"
          fgColor="#000000"
        />
      </div>
      
      <button
        onClick={handleDownload}
        disabled={isDownloading}
        className={`px-4 py-2 rounded-md flex items-center gap-2 ${
          isDownloading 
            ? 'bg-gray-300 cursor-not-allowed' 
            : 'bg-blue-600 hover:bg-blue-700 text-white'
        }`}
      >
        <Download className="w-4 h-4" />
        {isDownloading ? 'Downloading...' : 'Download QR Code'}
      </button>
      
      <div className="text-sm text-gray-500 text-center max-w-xs">
        <p>Scan this QR code to access your health profile</p>
        <p className="text-xs mt-1 break-all">{qrValue}</p>
      </div>
    </div>
  );
}

// Usage example:
// <QRCodeDisplay qrId="abc123" size={200} level="H" includeMargin={true} />
