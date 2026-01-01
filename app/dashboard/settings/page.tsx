import { getConfig, updateConfig } from "@/app/actions/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";

export default async function SettingsPage() {
  const currentKey = await getConfig("GEMINI_API_KEY");
  const maskedKey = currentKey
    ? `${currentKey.slice(0, 4)}...${currentKey.slice(-4)}`
    : "";

  return (
    <div className='flex flex-col gap-8 max-w-2xl'>
      <h1 className='text-3xl font-bold tracking-tight'>Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>AI Provider Configuration</CardTitle>
          <CardDescription>
            Configure the API keys for the AI models. Currently using Google
            Gemini (Free Tier).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={updateConfig} className='space-y-4'>
            <div className='space-y-2'>
              <label className='text-sm font-medium'>Gemini API Key</label>
              <Input
                name='apiKey'
                type='password'
                placeholder={maskedKey || "Enter API Key"}
                required
              />
              <p className='text-xs text-muted-foreground'>
                Your key is stored locally in your database.
              </p>
            </div>
            <Button type='submit'>Save Configuration</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
