import Navbar from "./navbar";
import styles from "./styles";

interface DocumentProps {
  title: string;
  children: ReturnType<typeof Navbar>;
}

export default function Document({ title, children }: DocumentProps) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#f5f2e9" />
        <title>{title} · Contemplations</title>
        <meta name="description" content="A quiet space to explore ideas through thoughtful questions." />
        <style dangerouslySetInnerHTML={{ __html: styles }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
