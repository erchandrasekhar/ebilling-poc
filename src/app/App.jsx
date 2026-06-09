import { CssBaseline, ThemeProvider } from '@mui/material';
import { useMemo, useState } from 'react';
import AppRoutes from '../routes/AppRoutes.jsx';
import { createAppTheme } from '../theme/createAppTheme.js';

export default function App() {
  const [mode, setMode] = useState('light');
  const theme = useMemo(() => createAppTheme(mode), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppRoutes mode={mode} onToggleMode={() => setMode((value) => (value === 'light' ? 'dark' : 'light'))} />
    </ThemeProvider>
  );
}
