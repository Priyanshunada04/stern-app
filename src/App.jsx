import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './store.jsx';
import { SignIn, SignUp, ResetPassword } from './screens/Auth.jsx';
import Onboarding from './screens/Onboarding.jsx';
import Home from './screens/Home.jsx';
import Housing from './screens/Housing.jsx';
import Listing from './screens/Listing.jsx';
import TourRequest from './screens/TourRequest.jsx';
import TourConfirmed from './screens/TourConfirmed.jsx';
import Roommates, { RequestSent } from './screens/Roommates.jsx';
import Messages from './screens/Messages.jsx';
import Profile, { EditProfile, Settings } from './screens/Profile.jsx';

function Start() {
  const { state } = useStore();
  if (!state.signedIn) return <Navigate to="/signin" replace />;
  return <Navigate to={state.onboarded ? '/home' : '/onboarding/1'} replace />;
}

// Signed-in pages; send people back to sign in or setup if they skipped it.
function Private({ children, allowOnboarding = false }) {
  const { state } = useStore();
  if (!state.signedIn) return <Navigate to="/signin" replace />;
  if (!state.onboarded && !allowOnboarding) return <Navigate to="/onboarding/1" replace />;
  return children;
}

function Screens() {
  const location = useLocation();
  return (
    <div className="screen-anim" key={location.pathname}>
      <Routes location={location}>
        <Route path="/" element={<Start />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/reset" element={<ResetPassword />} />
        <Route path="/onboarding/:step" element={<Private allowOnboarding><Onboarding /></Private>} />
        <Route path="/home" element={<Private><Home /></Private>} />
        <Route path="/housing" element={<Private><Housing /></Private>} />
        <Route path="/listing/:id" element={<Private><Listing /></Private>} />
        <Route path="/listing/:id/tour" element={<Private><TourRequest /></Private>} />
        <Route path="/tours/:tourId" element={<Private><TourConfirmed /></Private>} />
        <Route path="/roommates" element={<Private><Roommates /></Private>} />
        <Route path="/roommates/:id/requested" element={<Private><RequestSent /></Private>} />
        <Route path="/messages" element={<Private><Messages /></Private>} />
        <Route path="/messages/:convId" element={<Private><Messages /></Private>} />
        <Route path="/profile" element={<Private><Profile /></Private>} />
        <Route path="/profile/edit" element={<Private><EditProfile /></Private>} />
        <Route path="/settings" element={<Private><Settings /></Private>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <div className="stage">
          <div className="device">
            <Screens />
          </div>
          <p className="stage-caption">Stern · HCI Phase 5 working prototype · mock data, saved in this browser</p>
        </div>
      </HashRouter>
    </StoreProvider>
  );
}
