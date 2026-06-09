import { Close, QrCodeScanner } from '@mui/icons-material';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { useEffect, useRef, useState } from 'react';

export default function BarcodeScanner({ onScan }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [manualCode, setManualCode] = useState('');
  const [status, setStatus] = useState('idle');
  const videoRef = useRef(null);
  const controlsRef = useRef(null);
  const lastScanRef = useRef({ value: '', time: 0 });

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    const reader = new BrowserMultiFormatReader();

    async function start() {
      setError('');
      setStatus('requesting');
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Camera access is not available in this browser. Use the USB/manual barcode field instead.');
        }

        controlsRef.current = await reader.decodeFromConstraints(
          {
            video: {
              facingMode: { ideal: 'environment' },
              width: { ideal: 1280 },
              height: { ideal: 720 }
            },
            audio: false
          },
          videoRef.current,
          (result) => {
            if (!result || cancelled) return;

            const value = result.getText();
            const now = Date.now();
            const isRepeat = lastScanRef.current.value === value && now - lastScanRef.current.time < 1200;
            if (!isRepeat) {
              lastScanRef.current = { value, time: now };
              onScan(value);
              setStatus(`Scanned ${value}. Ready for next barcode.`);
            }
          }
        );

        if (!cancelled) setStatus('Camera active. Point a barcode at the frame.');
      } catch (scanError) {
        if (cancelled) return;
        setError(scanError.message || 'Camera scanner could not be started.');
        setStatus('idle');
      }
    }

    start();

    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
      setStatus('idle');
    };
  }, [onScan, open]);

  function submitManual(event) {
    event.preventDefault();
    if (manualCode.trim()) {
      onScan(manualCode.trim());
      setManualCode('');
    }
  }

  return (
    <>
      <Stack component="form" direction={{ xs: 'column', sm: 'row' }} spacing={1} onSubmit={submitManual}>
        <TextField
          fullWidth
          label="USB scanner or barcode"
          value={manualCode}
          onChange={(event) => setManualCode(event.target.value)}
          autoComplete="off"
        />
        <Button type="submit" variant="contained">
          Add
        </Button>
        <Button startIcon={<QrCodeScanner />} variant="outlined" onClick={() => setOpen(true)}>
          Camera
        </Button>
      </Stack>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Camera Scanner</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            {error && <Alert severity="warning">{error}</Alert>}
            <Box sx={{ position: 'relative', overflow: 'hidden', borderRadius: 1, bgcolor: 'common.black' }}>
              <Box
                component="video"
                ref={videoRef}
                autoPlay
                playsInline
                muted
                sx={{ display: 'block', width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', bgcolor: 'common.black' }}
              />
              {status === 'requesting' && (
                <Stack
                  alignItems="center"
                  justifyContent="center"
                  spacing={1}
                  sx={{ position: 'absolute', inset: 0, color: 'common.white', bgcolor: 'rgba(0, 0, 0, 0.45)' }}
                >
                  <CircularProgress color="inherit" size={28} />
                  <Typography variant="body2">Starting camera...</Typography>
                </Stack>
              )}
            </Box>
            <Typography variant="body2" color="text.secondary">
              {status === 'idle' ? 'Allow camera permission when prompted, or use the USB/manual barcode field.' : status}
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button startIcon={<Close />} onClick={() => setOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
