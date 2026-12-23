import WeatherPage from "@/page/main";
import "./globals.css"; // 또는 '@/app/globals.css'
import { createClient } from "./lib/supabase/server";

export default async function Home() {
  return <WeatherPage />;
}
