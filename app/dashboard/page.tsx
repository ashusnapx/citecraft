import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { getCategories } from "@/app/actions/categories";
import { createCategory } from "@/app/actions/categories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { Trash2 } from "lucide-react";
import { deleteCategory } from "@/app/actions/delete";

export default async function DashboardPage() {
  const categories = await getCategories();

  return (
    <div className='flex flex-col gap-8'>
      <div className='flex items-center justify-between'>
        <h1 className='text-3xl font-bold tracking-tight'>Overview</h1>
      </div>

      <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
        <Card>
          <CardHeader>
            <CardTitle>Total Categories</CardTitle>
            <CardDescription>Active tracked categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='text-3xl font-bold'>{categories.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className='border rounded-lg p-6 bg-card'>
        <div className='flex items-center justify-between mb-4'>
          <h2 className='text-xl font-semibold'>Your Categories</h2>
        </div>

        {categories.length === 0 ? (
          <div className='text-center py-10 text-muted-foreground'>
            No categories yet. Create one to start tracking.
          </div>
        ) : (
          <div className='grid gap-4'>
            {categories.map((cat) => (
              <Card key={cat.id}>
                <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                  <div className='flex items-center gap-2'>
                    <CardTitle className='text-sm font-medium'>
                      {cat.name}
                    </CardTitle>
                    <form action={deleteCategory.bind(null, cat.id)}>
                      <Button
                        variant='ghost'
                        size='icon'
                        className='h-6 w-6 text-muted-foreground hover:text-destructive'
                      >
                        <Trash2 className='w-3 h-3' />
                      </Button>
                    </form>
                  </div>
                  <Button variant='ghost' size='sm' asChild>
                    <a href={`/dashboard/category/${cat.id}`}>View Analysis</a>
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className='text-xs text-muted-foreground'>
                    {cat.brands.length} Brands • {cat.runs.length} Runs
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <form action={createCategory} className='mt-8 flex gap-4 max-w-sm'>
          <Input name='name' placeholder='New Category (e.g. CRM)' required />
          <Button type='submit'>Add Category</Button>
        </form>
      </div>
    </div>
  );
}
