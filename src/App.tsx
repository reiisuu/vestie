import { lazy } from "react";
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.tsx";

const Landing = lazy(() => import("./pages/Landing.tsx"));
const Learn = lazy(() => import("./pages/Learn.tsx"));
const Simulate = lazy(() => import("./pages/Simulate.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Landing />} />
        <Route path="learn" element={<Learn />} />
        <Route path="simulate" element={<Simulate />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
