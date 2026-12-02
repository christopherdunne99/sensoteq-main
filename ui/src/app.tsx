import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { IssuesComponent } from "./components/Issues";
import "./app.css";

const queryClient = new QueryClient();

export const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="app-container">
        <header className="app-header">
          <div className="app-toolbar">
            <div className="app-toolbar-content">
              <h1 className="app-title">Issue Tracker</h1>
            </div>
          </div>
        </header>

        <div className="app-main">
          <IssuesComponent />
        </div>
      </div>
    </QueryClientProvider>
  );
};
