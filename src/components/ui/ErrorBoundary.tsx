// 렌더링 예외를 복구 화면으로 전환하는 공통 오류 경계
import { Component, type ReactNode } from 'react';
import { ErrorFallback } from './ErrorFallback';

interface ErrorBoundaryProps {
  children: ReactNode;
  title?: string;
  description?: string;
  onHome?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  private readonly handleHome = () => {
    if (this.props.onHome) {
      this.props.onHome();
      return;
    }
    window.location.replace(`${window.location.pathname}${window.location.search}#/dashboard`);
    window.location.reload();
  };

  private readonly handleReload = () => window.location.reload();

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          title={this.props.title}
          description={this.props.description}
          onHome={this.handleHome}
          onReload={this.handleReload}
        />
      );
    }
    return this.props.children;
  }
}
