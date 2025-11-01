import { useTranslation } from "react-i18next";
import { Button } from "./ui/button";

export const LanguageSwitcher = () => {
  const { i18n } = useTranslation();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant={i18n.language === "ka" ? "secondary" : "ghost"}
        size="sm"
        onClick={() => changeLanguage("ka")}
      >
        ქა
      </Button>
      <Button
        variant={i18n.language === "en" ? "secondary" : "ghost"}
        size="sm"
        onClick={() => changeLanguage("en")}
      >
        En
      </Button>
    </div>
  );
};
