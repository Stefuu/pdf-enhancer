import { pdfjs } from "react-pdf";
import Layout from "./components/Layout";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

function App() {
  return <Layout />;
}

export default App;
