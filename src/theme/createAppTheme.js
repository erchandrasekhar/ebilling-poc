import { createTheme } from '@mui/material/styles';

export function createAppTheme(mode = 'light') {
  return createTheme({
    palette: {
      mode,
      primary: {
        main: '#146C94'
      },
      secondary: {
        main: '#B85C38'
      },
      success: {
        main: '#2E7D32'
      },
      warning: {
        main: '#B7791F'
      },
      background: {
        default: mode === 'light' ? '#F6F8FA' : '#101418',
        paper: mode === 'light' ? '#FFFFFF' : '#171C22'
      }
    },
    shape: {
      borderRadius: 8
    },
    typography: {
      fontFamily: ['Inter', 'Roboto', 'Arial', 'sans-serif'].join(','),
      h4: {
        fontWeight: 700,
        letterSpacing: 0
      },
      h5: {
        fontWeight: 700,
        letterSpacing: 0
      },
      h6: {
        fontWeight: 700,
        letterSpacing: 0
      },
      button: {
        textTransform: 'none',
        fontWeight: 700,
        letterSpacing: 0
      }
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 8
          }
        }
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 8
          }
        }
      }
    }
  });
}
