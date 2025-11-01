import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { AuthDialog } from "./AuthDialog";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "./ui/button";
import { Library, LogOut } from "lucide-react";

export const Header = () => {
  const { t } = useTranslation("common");
  const { user, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-lg shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="group-hover:scale-110 transition-transform duration-200">
              <Logo className="w-8 h-8" />
            </div>
          </Link>
          
          <div className="flex items-center gap-4">
            {user && (
              <Link to="/library">
                <Button variant="ghost" size="sm" className="gap-2">
                  <Library className="w-4 h-4" />
                  <span className="hidden sm:inline">{t("library")}</span>
                </Button>
              </Link>
            )}
            
            <LanguageSwitcher />
            
            {user ? (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={signOut}
                className="gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">{t("sign_out")}</span>
              </Button>
            ) : (
              <AuthDialog />
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
