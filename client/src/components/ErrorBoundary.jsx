import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Application error boundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="pageLoader">
          <h2>Something unexpected happened</h2>
          <p>Please reload the page or return to the home page.</p>
          <button
            type="button"
            className="btnPrimary"
            onClick={() => {
              this.setState({ hasError: false });
              window.location.assign("/");
            }}
          >
            Back to Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
