
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import Dashboard from "./pages/Dashboard/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import Services from "./pages/Services/Services";
import Passport from "./pages/Passport/Passport";
import PassportApplication from "./pages/PassportApplication/PassportApplication";
import Applications from "./pages/Applications/Applications";
import ApplicationDetails from "./pages/ApplicationDetails/ApplicationDetails";

function ComingSoon() {
  return (
    <div className="container py-5 text-center">
      <h2>Page coming soon</h2>
      <p>This section is currently under development.</p>
    </div>
  );
}

function App() {
  return (
    <>
      <Navbar />

      <main>
        <Routes>
          {/* Public pages */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ComingSoon />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/passport" element={<Passport />} />
          <Route path="/services/passport/application" element={<PassportApplication />} />

          {/* Protected customer pages */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/applications" element={<Applications />} />
            <Route path="/payments" element={<ComingSoon />} />
            <Route path="/applications/:applicationId" element={<ApplicationDetails />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<ComingSoon />} />
        </Routes>
      </main>

      <Footer />
    </>
  );
}

export default App;
