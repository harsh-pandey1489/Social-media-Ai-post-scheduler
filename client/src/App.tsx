import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Layout from "./components/Layout";
import DashBoard from "./pages/DashBoard";
import Accounts from "./pages/Accounts";
import Scheduler from "./pages/Scheduler";
import AiComposer from "./pages/AiComposer";

import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./context/AuthContext";


const ProtectedRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <p>Loading...</p>;

  return isAuthenticated ? <Outlet /> : <Navigate to="/" replace />;
};

export default function App() {
    return (
        <>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                 <Route element={<ProtectedRoute />}>
                <Route element={<Layout/>}>
                <Route path='/dashboard' element={<DashBoard/>}/>
               < Route path='/accounts' element={<Accounts/>}/>
                < Route path='/schedule' element={<Scheduler/>}/>
                 < Route path='/ai-composer' element={<AiComposer/>}/>
                </Route>
                </Route>
            </Routes>
        </>
    );
}
