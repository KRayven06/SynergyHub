import dynamic from 'next/dynamic';

// ✅ Dynamic imports for heavy components to improve initial bundle size
// These components are loaded on-demand when needed

export const SynergyHelp = dynamic(() => import('./SynergyHelp'), {
    loading: () => null,
    ssr: false // Client-side only component
});

export const NotificationBell = dynamic(() => import('./ui/NotificationBell'), {
    loading: () => <div className="h-10 w-10" />,
    ssr: false // Client-side only component
});
