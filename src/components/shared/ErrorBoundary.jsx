import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

/**
 * React Error Boundary – fängt alle Render-Fehler ab.
 * Zeigt eine freundliche Fehlermeldung statt weißem Bildschirm.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[ARDOC] Unerwarteter Fehler:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen min-h-dvh flex items-center justify-center bg-kalkstein p-6">
          <div className="text-center max-w-sm">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-terracotta/10 mb-6">
              <AlertTriangle className="w-8 h-8 text-terracotta" strokeWidth={1.5} />
            </div>

            <h1 className="font-serif text-2xl text-waldboden mb-2">
              Ups, etwas ist schiefgelaufen
            </h1>

            <p className="text-stein mb-6 leading-relaxed">
              Ein unerwarteter Fehler ist aufgetreten. Keine Sorge – deine Daten
              sind sicher in der lokalen Datenbank gespeichert.
            </p>

            {this.state.error && (
              <pre className="text-xs text-stein/50 bg-sand-light rounded-xl p-3 mb-6 text-left overflow-auto max-h-32">
                {this.state.error.message}
              </pre>
            )}

            <button
              onClick={this.handleReset}
              className="btn-primary gap-2"
            >
              <RotateCcw size={18} />
              Neu laden
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
