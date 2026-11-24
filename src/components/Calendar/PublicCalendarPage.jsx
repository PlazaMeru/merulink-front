import { Suspense, lazy } from 'react';
import { EventProvider } from '../../context/EventContext';
import { useNotification } from '../../context/NotificationContext';
import GuestBar from '../Shared/GuestBar';
import LoadingSpinner from '../Shared/LoadingSpinner';

const Calendar = lazy(() => import('./Calendar'));

export default function PublicCalendarPage() {
  const { showNotification } = useNotification();

  return (
    <div className="min-h-screen bg-[#1e2022]">
      <GuestBar />
      <EventProvider showNotification={showNotification} publicMode>
          <main className="workspace flex-1 mt-5">
            <div className="content-center">
            <Suspense fallback={<LoadingSpinner />}>
              <Calendar publicMode />
            </Suspense>
          </div>
          </main>
      </EventProvider>
    </div>
  );
}
