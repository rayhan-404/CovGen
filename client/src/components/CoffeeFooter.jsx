"use client";

export function CoffeeFooter({ userName }) {
  return (
    <footer className="border-t border-cov-line bg-white/70 px-4 py-5 text-center text-sm text-muted-foreground">
      CovGen {userName ? `- Welcome, ${userName}` : ""}
    </footer>
  );
}
