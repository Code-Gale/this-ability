"use client";
import React from 'react';

interface State { hasError: boolean; error?: any; }
export class ErrorBoundary extends React.Component<{ children: React.ReactNode; fallback?: React.ReactNode }, State> {
  state: State = { hasError: false };
  static getDerivedStateFromError(error: any) { return { hasError: true, error }; }
  componentDidCatch(error: any, info: any) { if (process.env.NODE_ENV !== 'production') console.error('ErrorBoundary caught', error, info); }
  render() {
    if (this.state.hasError) return this.props.fallback || <div className="text-sm text-red-600">Panel failed to load.</div>;
    return this.props.children;
  }
}
