import { Component } from 'react';
import type { ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <main className="mx-auto max-w-lg p-6">
          <section
            aria-labelledby="app-error"
            className="rounded-xl border border-line bg-panel p-6"
            role="alert"
          >
            <h1 id="app-error" className="text-xl font-semibold">
              The admin workspace could not load
            </h1>
            <p className="mt-2 text-muted">Check the local configuration, then reload the page.</p>
            <button
              className="mt-5 rounded-lg bg-accent px-4 py-2 font-medium text-on-accent"
              onClick={() => location.reload()}
            >
              Reload page
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
