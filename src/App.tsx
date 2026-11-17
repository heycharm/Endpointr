import { BrowserRouter, Routes, Route } from "react-router-dom";

import AppLayout from "./layouts/AppLayout";
import Dashboard from "./features/dashboard/Dashboard";
import APIWorkspace from "./features/api-workspace/api-workspace";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/api-workspace" element={<APIWorkspace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
