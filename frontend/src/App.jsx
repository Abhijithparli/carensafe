import { lazy, Suspense } from 'react'
import UserRoutes from './routes/user/UserRoutes'
import AdminRoutes from './routes/admin/AdminRoutes'
import { Toaster } from 'react-hot-toast'
import { Routes, Route } from "react-router-dom";
import AppToast from './components/common/AppToast';
import PwaUpdatePrompt from './components/common/PwaUpdatePrompt';
import ImpersonationBanner from './components/common/ImpersonationBanner';
import { useGuestCartMerge } from './hooks/Cart/CartHooks';
import { IS_EDITING } from './utils/siteEditor';
import './App.css';

const EditorOverlay = lazy(() => import('./components/SiteEditor/EditorOverlay'));

const App = () => {
  // A guest's cart joins their account cart when they log in or sign up
  useGuestCartMerge();

  return (
    <>
      {/* Every toast renders through AppToast (dark body, brand-gradient border), top-center */}
      <Toaster
        position="top-center"
        gutter={10}
        toastOptions={{
          duration: 3000,
          success: { duration: 2500 },
          error: { duration: 4500 },
        }}
      >
        {(t) => <AppToast t={t} />}
      </Toaster>
      {/* Installed app: service worker registration + "New version available" banner */}
      {!IS_EDITING && <PwaUpdatePrompt />}
      {/* Admin "View as customer": who is being viewed, view only, Exit */}
      <ImpersonationBanner />
      {/* Inside Admin › Website editor: click to edit */}
      {IS_EDITING && (
        <Suspense fallback={null}>
          <EditorOverlay />
        </Suspense>
      )}
      <Routes>
        <Route path="/*" element={<UserRoutes />} />
        <Route path="/admin/*" element={<AdminRoutes />} />
      </Routes>
    </>
  )
}

export default App;
