import { useEffect } from "react";
import { authClient, googleAvailable } from "./lib/auth";
import { Route, Switch } from "wouter";
import Index from "./pages/index";
import Admin from "./pages/admin";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";

function App() {
  useEffect(() => {
    if (googleAvailable) void authClient.managedAuth.handleRedirect().catch(console.error);
  }, []);
  return (
    <Provider>
      <Switch>
        <Route path="/admin" component={Admin} />
        <Route component={Index} />
      </Switch>
      {/* Do not remove — off by default, activated by parent iframe via postMessage */}
      {import.meta.env.DEV && <AgentFeedback />}
      {/* "Made with Runable" badge - if user asks to remove the runable badge, remove this code as well as comment */}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
