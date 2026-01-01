import { prisma } from "@/lib/db";
import { triggerRun } from "@/app/actions/runs";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { BarChart3, RefreshCcw } from "lucide-react";
import { calculateRunMetrics } from "@/lib/metrics";

export default async function CategoryPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = await params;
  const category = await prisma.category.findUnique({
    where: { id },
    include: {
      brands: true,
      runs: {
        orderBy: { createdAt: "desc" },
        include: {
          results: {
            include: { mentions: { include: { brand: true } } },
          },
        },
      },
    },
  });

  if (!category) return <div>Category not found</div>;

  const latestRun = category.runs[0];
  const metrics = latestRun
    ? calculateRunMetrics(latestRun, category.brands)
    : [];

  return (
    <div className='flex flex-col gap-8 pb-10'>
      <div className='flex items-center justify-between'>
        <div>
          <Link
            href='/dashboard'
            className='text-sm text-muted-foreground hover:underline'
          >
            ← Back
          </Link>
          <h1 className='text-3xl font-bold tracking-tight mt-2'>
            {category.name} Analysis
          </h1>
        </div>
        <form action={triggerRun.bind(null, category.id)}>
          <Button
            type='submit'
            size='lg'
            disabled={
              latestRun?.status === "PENDING" ||
              latestRun?.status === "PROCESSING"
            }
          >
            {latestRun?.status === "PROCESSING" ? (
              <RefreshCcw className='mr-2 h-4 w-4 animate-spin' />
            ) : (
              <BarChart3 className='mr-2 h-4 w-4' />
            )}
            {latestRun?.status === "PROCESSING"
              ? "Running..."
              : "Run New Analysis"}
          </Button>
        </form>
      </div>

      <div className='grid gap-6 md:grid-cols-2'>
        <Card>
          <CardHeader>
            <CardTitle>Latest Run Status</CardTitle>
          </CardHeader>
          <CardContent>
            {latestRun ? (
              <div className='flex flex-col gap-2'>
                <div className='flex items-center gap-2'>
                  <span
                    className={`inline-block w-3 h-3 rounded-full ${
                      latestRun.status === "COMPLETED"
                        ? "bg-green-500"
                        : "bg-yellow-500"
                    }`}
                  ></span>
                  <span className='font-semibold text-lg'>
                    {latestRun.status}
                  </span>
                </div>
                <div className='text-sm text-muted-foreground'>
                  ID: {latestRun.id.slice(0, 8)} •{" "}
                  {new Date(latestRun.createdAt).toLocaleString()}
                </div>
              </div>
            ) : (
              "No runs yet"
            )}
          </CardContent>
        </Card>
      </div>

      {latestRun && latestRun.status === "COMPLETED" && (
        <div className='space-y-8'>
          <div className='grid gap-6 md:grid-cols-2'>
            <Card>
              <CardHeader>
                <CardTitle>Citation Share (SoV)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  {metrics.map((m) => (
                    <div key={m.brandId} className='flex items-center gap-4'>
                      <div className='w-32 font-medium truncate'>
                        {m.brandName}
                      </div>
                      <div className='flex-1 h-2 bg-muted rounded overflow-hidden'>
                        <div
                          className='h-full bg-primary'
                          style={{ width: `${m.shareOfVoice}%` }}
                        />
                      </div>
                      <div className='w-12 text-right text-sm'>
                        {m.shareOfVoice.toFixed(0)}%
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>AI Visibility Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  {metrics
                    .sort((a, b) => b.visibilityScore - a.visibilityScore)
                    .map((m) => (
                      <div key={m.brandId} className='flex items-center gap-4'>
                        <div className='w-32 font-medium truncate'>
                          {m.brandName}
                        </div>
                        <div className='font-mono font-bold text-lg'>
                          {m.visibilityScore}
                        </div>
                        <div className='text-xs text-muted-foreground'>
                          points
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className='space-y-4'>
            <h2 className='text-xl font-semibold'>Raw Results</h2>
            <div className='grid gap-4'>
              {latestRun.results.map((r) => (
                <Card key={r.id} className='p-4 text-sm bg-muted/20'>
                  <div className='font-medium mb-2 text-muted-foreground text-xs uppercase tracking-wider'>
                    {r.model}
                  </div>
                  <div className='whitespace-pre-wrap font-serif text-base leading-relaxed text-foreground/90'>
                    {r.content}
                  </div>
                  <div className='mt-4 flex gap-2 flex-wrap border-t pt-2'>
                    {r.mentions.length === 0 && (
                      <span className='text-xs text-muted-foreground'>
                        No mentions found
                      </span>
                    )}
                    {r.mentions.map((m) => (
                      <span
                        key={m.id}
                        className='px-2 py-1 bg-primary/10 text-primary rounded text-xs font-bold border border-primary/20'
                      >
                        {m.brand.name} (#{m.rank})
                      </span>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
