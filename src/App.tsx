import { Route, Routes } from "react-router-dom";

export function App() {
  return (
    <Routes>
      <Route path="*" element={<Placeholder />} />
    </Routes>
  );
}

function Placeholder() {
  return (
    <main>
      <h1>Resultify</h1>
      <p>Chess results you can read in two minutes. Results appear here once content is generated.</p>
    </main>
  );
}
