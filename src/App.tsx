import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Hub } from './screens/Hub';
import { Capture } from './screens/Capture';
import { Confirm } from './screens/Confirm';
import { Account } from './screens/Account';
import { BankSdk } from './screens/BankSdk';
import { Review } from './screens/Review';
import { Home } from './screens/Home';

export default function App() {
  return (
    <Layout
      renderRoutes={(location) => (
        <Routes location={location}>
          <Route path="/" element={<Hub />} />
          <Route path="/license/capture" element={<Capture />} />
          <Route path="/license/confirm" element={<Confirm />} />
          <Route path="/license/manual" element={<Confirm manual />} />
          <Route path="/account" element={<Account />} />
          <Route path="/account/bank" element={<BankSdk />} />
          <Route path="/review" element={<Review />} />
          <Route path="/home" element={<Home />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    />
  );
}
