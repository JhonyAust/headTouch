import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-2xl font-bold text-ink">This page could not be shown</h1>
        <p className="max-w-md text-gray-600">Please reload the page. If it keeps happening, contact us at headtouchbd@gmail.com.</p>
        <button
          onClick={() => window.location.assign("/")}
          className="h-11 rounded-md bg-ht_primary px-6 font-semibold text-white hover:bg-ht_primary_hover"
        >
          Reload
        </button>
      </div>
    );
  }
}
