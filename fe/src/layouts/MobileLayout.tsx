import { ReactNode, useState } from "react";
import { AppHeader } from "../components/AppHeader";
import { Sidebar } from "../components/Sidebar";

interface MobileLayoutProps {
  children: ReactNode;
  headerTitle?: string;
  showBack?: boolean;
  customHeader?: ReactNode;
}

export const MobileLayout: React.FC<MobileLayoutProps> = ({
  children,
  headerTitle,
  showBack = false,
  customHeader,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-layout">
      {/* Mobile Sidebar - Overlay */}
      <Sidebar
        isOpen={isMobileMenuOpen}
        onClose={closeMobileMenu}
        isMobile={true}
      />

      {/* Header */}
      <header className="flex-shrink-0 ">
        {customHeader || (
          <AppHeader
            title={headerTitle}
            showBack={showBack}
            showMenuButton={true}
            onMenuClick={toggleMobileMenu}
          />
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 xl:bg-main bg-layout overflow-y-auto custom-scrollbar">
        {children}
      </main>
    </div>
  );
};
