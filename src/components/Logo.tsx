export const Logo = ({ className = "w-8 h-8" }: { className?: string }) => {
  // Use the static `public/logo.png` shipped with the app.
  // Vite serves files in `public/` at the site root, so `/logo.png` is correct.
  return (
    <img
      src="/logo.png"
      alt="Georgian Vidsrc Logo"
      className={className}
      // keep it inline-block so sizing classes apply predictably
      style={{ display: "inline-block" }}
    />
  );
};
