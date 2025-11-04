import { ReactNode } from "react";
import { AppHeader } from "../components/AppHeader";
import { Sidebar } from "../components/Sidebar";

interface DesktopLayoutProps {
  children: ReactNode;
  headerTitle?: string;
  showBack?: boolean;
  customHeader?: ReactNode;
}

export const DesktopLayout: React.FC<DesktopLayoutProps> = ({
  children,
  headerTitle,
  showBack = false,
  customHeader,
}) => {
  return (
    <div className="h-screen flex flex-col bg-layout max-h-[]">
      {/* Header - Always at top */}
      <header className="flex-shrink-0 ">
        {customHeader || (
          <AppHeader
            title={headerTitle}
            showBack={showBack}
            showMenuButton={false}
            onMenuClick={() => {}}
          />
        )}
      </header>

      {/* Main Content Area with Sidebar */}
      <div className="flex-1 flex">
        {/* Sidebar - Always visible on desktop */}
        <div className="w-1/5 max-h-[calc(100vh-70px)]">
          <Sidebar isOpen={true} onClose={() => {}} isMobile={false} />
        </div>

        {/* Main Content */}
        <main className="flex-1 bg-main overflow-y-auto custom-scrollbar max-h-[calc(100vh-70px)]">
          {children}
        </main>
      </div>
    </div>
  );
};
