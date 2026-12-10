import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

/** Binario preset for PrimeNG (hand-off section 3.1). */
export const Binario = definePreset(Aura, {
  primitive: { borderRadius: { md: '12px', lg: '22px', xl: '28px' } },
  semantic: {
    primary: {
      50: '#fbeeec', 100: '#f4d3cf', 200: '#eaa9a1', 300: '#df7e73', 400: '#d45a4c',
      500: '#C8402F', 600: '#a93526', 700: '#8a2b1f', 800: '#6b2118', 900: '#4c1811', 950: '#2e0e0a',
    },
    focusRing: { width: '3px', style: 'solid', color: 'rgb(30 111 106 / .4)', offset: '2px' },
    colorScheme: {
      light: {
        surface: { 0: '#ffffff', 50: '#F5F7F6', 100: '#DCE7EC', 200: '#D9CFBE', 500: '#5E6B66', 900: '#15302C' },
        formField: {
          borderColor: '#D9CFBE', hoverBorderColor: '#15302C', focusBorderColor: '#1E6F6A',
          invalidBorderColor: '#B3261E', color: '#15302C', placeholderColor: '#5E6B66',
        },
        text: { color: '#15302C', mutedColor: '#5E6B66' },
      },
    },
  },
  components: {
    button: { root: { borderRadius: '999px', paddingX: '28px', paddingY: '16px' } },
    dialog: { root: { borderRadius: '6px' } },
    toast: { root: { borderRadius: '18px' } },
  },
});
