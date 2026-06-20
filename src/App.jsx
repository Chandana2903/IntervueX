import { useEffect, useState } from "react";
import { SignIn, SignUp, useAuth } from "@clerk/react";
import { Navigate, Route, Routes } from "react-router-dom";
import AuthLayout from "./components/layouts/AuthLayout";
import PageLayout from "./components/layouts/PageLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Aboutpage from "./pages/Aboutpage";
import CreateSessionPage from "./pages/CreateSessionPage";
import DashboardPage from "./pages/DashboardPage";
import Featurespage from "./pages/Featurespage";
import Homepage from "./pages/Homepage";
import ProblemEditorPage from "./pages/ProblemEditorPage";
import ProblemsListPage from "./pages/ProblemsListPage";
import SessionPage from "./pages/SessionPage";
import { registerClerkTokenGetter } from "./lib/axios";

function App() {
  const { getToken } = useAuth();
  const [theme, setTheme] = useState(() => {
    const savedTheme = window.localStorage.getItem("intervuex-theme");
    if (savedTheme) {
      return savedTheme;
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem("intervuex-theme", theme);
  }, [theme]);

  useEffect(() => {
    registerClerkTokenGetter(() => getToken());
  }, [getToken]);

  return (
    <div className="app-shell">
      <Routes>
        <Route
          path="/"
          element={
            <PageLayout theme={theme} setTheme={setTheme}>
              <Homepage />
            </PageLayout>
          }
        />
        <Route
          path="/features"
          element={
            <PageLayout theme={theme} setTheme={setTheme}>
              <Featurespage />
            </PageLayout>
          }
        />
        <Route
          path="/about"
          element={
            <PageLayout theme={theme} setTheme={setTheme}>
              <Aboutpage />
            </PageLayout>
          }
        />
        <Route
          path="/sign-in/*"
          element={
            <AuthLayout theme={theme} setTheme={setTheme}>
              <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" />
            </AuthLayout>
          }
        />
        <Route
          path="/sign-up/*"
          element={
            <AuthLayout theme={theme} setTheme={setTheme}>
              <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />
            </AuthLayout>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage theme={theme} setTheme={setTheme} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-session"
          element={
            <ProtectedRoute>
              <CreateSessionPage theme={theme} setTheme={setTheme} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/problems"
          element={
            <ProtectedRoute>
              <ProblemsListPage theme={theme} setTheme={setTheme} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/problems/new"
          element={
            <ProtectedRoute>
              <ProblemEditorPage theme={theme} setTheme={setTheme} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/problem/:id"
          element={
            <ProtectedRoute>
              <ProblemEditorPage theme={theme} setTheme={setTheme} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/session/:id"
          element={
            <ProtectedRoute>
              <SessionPage theme={theme} setTheme={setTheme} />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
