import { prisma } from "@/lib/db";
import { createBrand } from "@/app/actions/brands";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { deleteBrand } from "@/app/actions/delete";
import { Trash2 } from "lucide-react";

export default async function BrandsPage() {
  const categories = await prisma.category.findMany();
  const brands = await prisma.brand.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className='flex flex-col gap-8'>
      <h1 className='text-3xl font-bold tracking-tight'>Brands</h1>

      <div className='grid gap-8 md:grid-cols-[2fr_1fr]'>
        <div className='space-y-4'>
          {brands.length === 0 ? (
            <div className='text-muted-foreground'>No brands tracked.</div>
          ) : (
            <div className='grid gap-4'>
              {brands.map((brand) => (
                <Card key={brand.id}>
                  <CardContent className='flex items-center justify-between p-4'>
                    <div className='flex items-center gap-4'>
                      <div
                        className='w-4 h-4 rounded-full'
                        style={{ backgroundColor: brand.color || "#ccc" }}
                      />
                      <div>
                        <div className='font-semibold'>{brand.name}</div>
                        <div className='text-sm text-muted-foreground text-xs'>
                          {brand.category.name} • {brand.aliases.join(", ")}
                        </div>
                      </div>
                    </div>
                    <div className='flex items-center gap-2'>
                      {brand.isUserBrand && <Badge>My Brand</Badge>}
                      <form action={deleteBrand.bind(null, brand.id)}>
                        <Button
                          variant='ghost'
                          size='icon'
                          className='text-destructive hover:text-destructive'
                        >
                          <Trash2 className='w-4 h-4' />
                        </Button>
                      </form>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Add Brand</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createBrand} className='flex flex-col gap-4'>
              <div>
                <label className='text-sm font-medium'>Name</label>
                <Input name='name' placeholder='e.g. Salesforce' required />
              </div>
              <div>
                <label className='text-sm font-medium'>
                  Aliases (comma sep)
                </label>
                <Input name='aliases' placeholder='sfdc, salesforce crm' />
              </div>
              <div>
                <label className='text-sm font-medium'>Color (Hex)</label>
                <Input
                  name='color'
                  placeholder='#00a1e0'
                  defaultValue='#333333'
                />
              </div>
              <div>
                <label className='text-sm font-medium'>Category</label>
                <select
                  name='categoryId'
                  className='w-full border rounded-md p-2 text-sm bg-background'
                  required
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className='flex items-center gap-2'>
                <input type='checkbox' name='isUserBrand' id='isUserBrand' />
                <label htmlFor='isUserBrand' className='text-sm'>
                  This is my brand
                </label>
              </div>
              <Button type='submit'>Add Brand</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
