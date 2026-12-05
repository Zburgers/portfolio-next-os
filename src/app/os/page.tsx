'use client';

import { DesktopProvider } from '@/context/DesktopContext';
import { SystemBootProvider } from '@/context/SystemBootContext';
import BootSequence from '@/components/boot/BootSequence';
import Desktop from '@/components/system/Desktop';

/** The desktop-OS experiment, kept as an easter egg: `startx` in the homepage terminal, or /os. */
export default function OsPage() {
  return (
    <SystemBootProvider>
      <DesktopProvider>
        <BootSequence>
          <Desktop />
        </BootSequence>
      </DesktopProvider>
    </SystemBootProvider>
  );
}
