import { lazy } from "react";
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.tsx";

const Landing = lazy(() => import("./pages/Landing.tsx"));
const Learn = lazy(() => import("./pages/Learn.tsx"));
const ModulePlayer = lazy(() => import("./pages/ModulePlayer.tsx"));
const Simulate = lazy(() => import("./pages/Simulate.tsx"));
const Market = lazy(() => import("./pages/Market.tsx"));
const StockDetail = lazy(() => import("./pages/StockDetail.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Landing />} />
        <Route path="learn" element={<Learn />} />
        <Route path="learn/:moduleId" element={<ModulePlayer />} />
        <Route path="simulate" element={<Simulate />} />
        <Route path="market" element={<Market />} />
        <Route path="market/:ticker" element={<StockDetail />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
