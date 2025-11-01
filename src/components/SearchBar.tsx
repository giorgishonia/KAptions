import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}

export const SearchBar = ({ onSearch, placeholder = "Search movies..." }: SearchBarProps) => {
  const [value, setValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(value);
    }, 300);
    
    return () => clearTimeout(timer);
  }, [value, onSearch]);
  
  const clearSearch = () => {
    setValue("");
  };
  
  return (
    <div className={`relative w-full max-w-2xl transition-all duration-300 ${isFocused ? 'scale-105' : ''}`}>
      <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200 ${
        isFocused ? 'text-primary' : 'text-muted-foreground'
      }`} />
      <Input 
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className="pl-12 pr-12 h-14 text-lg bg-card/50 backdrop-blur-sm border-2 border-border hover:border-primary/50 focus:border-primary transition-all duration-200 rounded-2xl shadow-lg"
      />
      {value && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearSearch}
          className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 p-0 rounded-full hover:bg-destructive/10"
        >
          <X className="w-4 h-4" />
        </Button>
      )}
    </div>
  );
};
