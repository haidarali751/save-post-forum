import './globals.css';
import Providers from './providers';

export const metadata = {
  title: 'Saved Posts Student Forum',
  description: 'Enrolled student courses discussion feed and saved posts bookmark portal.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <script dangerouslySetInnerHTML={{
          __html: `
          window.addEventListener('error', function(e) {
            var div = document.getElementById('debug-err-banner');
            if (!div) {
              div = document.createElement('div');
              div.id = 'debug-err-banner';
              div.style.position = 'fixed';
              div.style.bottom = '10px';
              div.style.left = '10px';
              div.style.right = '10px';
              div.style.background = '#ef4444';
              div.style.color = '#ffffff';
              div.style.padding = '16px';
              div.style.zIndex = '999999';
              div.style.fontSize = '14px';
              div.style.fontFamily = 'monospace';
              div.style.borderRadius = '8px';
              div.style.whiteSpace = 'pre-wrap';
              div.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)';
              document.body.appendChild(div);
            }
            div.innerText += '\\nClient Error: ' + e.message + ' at ' + e.filename + ':' + e.lineno + ' col ' + e.colno;
          });
          window.addEventListener('unhandledrejection', function(e) {
            var div = document.getElementById('debug-err-banner');
            if (!div) {
              div = document.createElement('div');
              div.id = 'debug-err-banner';
              div.style.position = 'fixed';
              div.style.bottom = '10px';
              div.style.left = '10px';
              div.style.right = '10px';
              div.style.background = '#b91c1c';
              div.style.color = '#ffffff';
              div.style.padding = '16px';
              div.style.zIndex = '999999';
              div.style.fontSize = '14px';
              div.style.fontFamily = 'monospace';
              div.style.borderRadius = '8px';
              div.style.whiteSpace = 'pre-wrap';
              div.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)';
              document.body.appendChild(div);
            }
            div.innerText += '\\nUnhandled Rejection: ' + (e.reason ? (e.reason.message || e.reason) : 'unknown reason');
          });
        ` }} />
      </head>
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}

