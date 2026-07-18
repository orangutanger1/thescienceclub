import localFont from 'next/font/local';

export const openSauce = localFont({
  src: [
    { path: './fonts/OpenSauceOne-Regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/OpenSauceOne-Medium.woff2', weight: '500', style: 'normal' },
    { path: './fonts/OpenSauceOne-Bold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-sauce',
  display: 'swap',
});

export const peaceSans = localFont({
  src: './fonts/PeaceSans.woff2',
  weight: '900',
  variable: '--font-peace',
  display: 'swap',
});
