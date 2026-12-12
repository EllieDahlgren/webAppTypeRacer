import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(
      "Render error caught by ErrorBoundary:",
      error,
      info.componentStack,
    );
  }

  render() {
    if (this.state.hasError) {
      return (
        <main role="alert" style={{ padding: "2rem", textAlign: "center" }}>
          <h1>Something went wrong</h1>
          <p>The page hit an unexpected error.</p>
          <p>
            <button onClick={() => this.setState({ hasError: false })}>
              Try again
            </button>{" "}
            <a href="/">Back to lobby</a>
          </p>
        </main>
      );
    }
    return this.props.children;
  }
}
