import './globals.css';
import Navbar from '../components/Navbar';
import Chatbot from '../components/Chatbot';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
        <Chatbot />
      </body>
    </html>
  );
}
