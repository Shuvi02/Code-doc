import './globals.css';
import Script from 'next/script';

export const metadata = {
  title: 'CodeDoc AI — Deep Codebase Analysis',
  description: 'AI-powered documentation and analysis of your codebase',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Fraunces:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        {children}
        <Script 
          src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"
          strategy="beforeInteractive"
        />
        <Script 
          src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"
          strategy="lazyOnload"
        />
        <Script id="mermaid-init" strategy="afterInteractive">
          {`
            window.addEventListener('load', () => {
              if (window.mermaid) {
                window.mermaid.initialize({ startOnLoad: false, theme: 'default', securityLevel: 'loose', flowchart: { curve: 'basis' } });
                window.mermaidReady = true;
              }
            });
          `}
        </Script>
      </body>
    </html>
  );
}
