import { useEffect, useState, type ComponentType } from 'react';

const files = import.meta.glob('./pages/*.jsx', { eager: true }) as Record<string, { default: ComponentType }>;
const pages: Record<string, ComponentType> = {};
for (const [path, file] of Object.entries(files)) pages[path.slice(8, -4)] = file.default;

const pageFrom = (hash: string) => {
  const name = hash.replace(/^#\/?/, '') || 'Start';
  return name in pages ? name : 'Start';
};

export default function App() {
  const [name, setName] = useState(() => pageFrom(location.hash));
  useEffect(() => {
    const go = () => setName(pageFrom(location.hash));
    window.addEventListener('hashchange', go);
    return () => window.removeEventListener('hashchange', go);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [name]);
  const Page = pages[name];
  return (
    <main className="app" key={name}>
      <Page />
    </main>
  );
}
