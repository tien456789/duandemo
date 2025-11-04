import { ReactNode } from "react";
import { AppHeader } from "../components/AppHeader";

interface LayoutProps {
  children: ReactNode;
  showHeader?: boolean;
  showFooter?: boolean;
  headerTitle?: string;
  showBack?: boolean;
  customHeader?: ReactNode;
}

export const UnauthLayout: React.FC<LayoutProps> = ({
  children,
  showHeader = true,
  headerTitle,
  showBack = false,
  customHeader,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-layout">
      {/* Header */}
      {showHeader && (
        <header>
          {customHeader || (
            <AppHeader title={headerTitle} showBack={showBack} />
          )}
        </header>
      )}

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center bg-main">
        <div className="w-full max-w-md p-4 bg-content rounded-lg border border-content">
          {children}
        </div>
      </main>
    </div>
  );
};
