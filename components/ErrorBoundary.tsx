// KEAN Spaceship - Error Boundary Component
// Catches React errors and shows fallback UI

import React, { Component, ErrorInfo, ReactNode } from 'react';
import * as Sentry from '@sentry/nextjs';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
    
    // Log to Sentry (if configured)
    if (typeof Sentry !== 'undefined') {
      Sentry.captureException(error, {
        contexts: {
          react: {
            componentStack: errorInfo.componentStack
          }
        }
      });
    }
    
    this.setState({
      error,
      errorInfo
    });
  }

  render() {
    if (this.state.hasError) {
      // Custom fallback
      if (this.props.fallback) {
        return this.props.fallback;
      }
      
      // Default fallback
      return <ErrorFallback error={this.state.error} />;
    }

    return this.props.children;
  }
}

// Default Error Fallback UI
function ErrorFallback({ error }: { error?: Error }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">⚠️</span>
        </div>
        
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          Oops! Etwas ist schiefgelaufen
        </h1>
        
        <p className="text-slate-600 mb-6">
          Ein unerwarteter Fehler ist aufgetreten. Wir wurden benachrichtigt und arbeiten an einer Lösung.
        </p>
        
        {process.env.NODE_ENV === 'development' && error && (
          <details className="text-left bg-slate-50 p-4 rounded-lg mb-6">
            <summary className="cursor-pointer font-semibold text-sm mb-2">
              Fehlerdetails (nur in Development)
            </summary>
            <pre className="text-xs overflow-auto">
              {error.toString()}
            </pre>
          </details>
        )}
        
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Seite neu laden
          </button>
          
          <button
            onClick={() => window.location.href = '/'}
            className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition"
          >
            Zur Startseite
          </button>
        </div>
        
        <p className="text-xs text-slate-400 mt-6">
          Fehler-ID: {Math.random().toString(36).substring(7)}
        </p>
      </div>
    </div>
  );
}

// Usage in app:
// import { ErrorBoundary } from '@/components/ErrorBoundary';
//
// <ErrorBoundary>
//   <YourComponent />
// </ErrorBoundary>

