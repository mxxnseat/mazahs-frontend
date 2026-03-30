import "./App.css";
// import { MicStreamer } from "./mic-streamer";
import { SearchSection } from "./features/search/ui/search-section";
import { Upload } from "./features/upload/ui/upload";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div id="app">
        <SearchSection />
        <Upload />
      </div>
    </QueryClientProvider>
  );
}

export default App;
