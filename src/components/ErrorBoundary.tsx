import { Component, type ReactNode } from 'react';

type State = { message: string | null };

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { message: null };

  static getDerivedStateFromError(error: Error): State {
    return { message: error.message || 'Something went wrong.' };
  }

  render() {
    if (this.state.message) {
      return (
        <main className="wrap">
          <section className="panel" role="alert">
            <h1>SchemeSaathi hit a problem.</h1>
            <p>திட்டத் துணை ஒரு சிக்கலைச் சந்தித்தது. Refresh the page. Your saved profiles stay on this phone.</p>
            <p className="fine">{this.state.message}</p>
            <button className="primary" type="button" onClick={() => window.location.reload()}>
              Reload
            </button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
