import { Navbar } from "@/components/navbar";

export default function App({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-neutral-950">
      <Navbar />
      
      <main className="bg-neutral-950">
       {children}
      </main>
    </div>
  );
}