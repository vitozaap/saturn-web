import { AppMain } from "@/components/app-main";
import { Uploader } from "@/components/compress/upload/uploader/uploader";

export default function Home() {
  return (
    <AppMain className="flex flex-col">
      <Uploader />
    </AppMain>
  );
}
