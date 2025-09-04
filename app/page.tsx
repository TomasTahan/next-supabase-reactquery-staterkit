import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";


export default async function Home() {
  const supabase = await createClient();
  
    const { data } = await supabase.auth.getClaims();
    if (data?.claims) {
      redirect("/protected");
    }
  return (
    <main className="min-h-screen flex flex-col items-center">
      
    </main>
  );
}
