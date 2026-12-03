# កិច្ចការក្នុងថ្នាក់៖ RTK Query ជាមួយ Data Table

## របៀបដំណើរការ

1. ពន្លា ZIP ហើយបើក Folder `rtk-query-products` ក្នុង VS Code។
2. បើក Terminal នៅក្នុង Folder ដែលមានឯកសារ `package.json`។
3. ដំឡើង Node.js 22 ឬ 24 LTS ប្រសិនបើមិនទាន់មាន។ បន្ទាប់មករត់៖

```bash
npm install
npm run dev
```

4. បើក Browser ទៅ **http://localhost:3000**។ ត្រូវមានអ៊ីនធឺណិត ដើម្បីទាញទិន្នន័យពី API។

មិនចាំបាច់បង្កើតគណនី ឬដាក់ API Key ទេ។

## កូដដំណើរការយ៉ាងដូចម្តេច?

**១. បង្កើត API ជាមួយ RTK Query**

ឯកសារ `src/store/products-api.ts` ប្រើ `createApi()` ដើម្បីកំណត់ API និងប្រើ `fetchBaseQuery()` ដើម្បីផ្ញើ HTTP GET ទៅ៖

```text
https://ishop.cheat.casa/api/v1/products
```

Endpoint នេះមានការបែងចែកទំព័រ។ ការហៅតែមួយដងដោយមិនកំណត់ Parameter នឹងបានតែ 12 ផលិតផលដំបូង។ ដូច្នេះ កូដប្រើ `queryFn()` ដើម្បីទាញទំព័រដំបូង រួចអាន `totalPages` និងទាញទំព័រដែលនៅសល់ឱ្យគ្រប់។ រាល់ Request នៅតែឆ្លងកាត់ `fetchBaseQuery()` របស់ RTK Query។

**២. ភ្ជាប់ Redux Store**

ឯកសារ `src/store/store.ts` ដាក់ `productsApi.reducer` និង `productsApi.middleware` ក្នុង Redux Store។ ឯកសារ `src/app/providers.tsx` ប្រើ `<Provider>` ដើម្បីឱ្យ Component ខាងក្នុងអាចប្រើ Store បាន។

**៣. ទាញទិន្នន័យក្នុង Component**

ឯកសារ `src/features/products/products-page.tsx` ប្រើ Hook ដែល RTK Query បង្កើតឱ្យ៖

```tsx
const { data, isLoading, isFetching, isError, error, refetch } =
  useGetProductsQuery();
```

- `data`៖ បញ្ជីផលិតផលដែលទាញបានគ្រប់ទំព័រ។
- `isLoading`៖ កំពុងទាញលើកដំបូង។
- `isFetching`៖ កំពុងផ្ញើ Request រួមទាំងពេល Refresh។
- `isError` និង `error`៖ សម្រាប់បង្ហាញបញ្ហា។
- `refetch()`៖ ទាញទិន្នន័យថ្មីម្តងទៀត។

RTK Query រក្សាទុកទិន្នន័យក្នុង Cache ហើយជួយកាត់បន្ថយ Request ដែលស្ទួនគ្នា។

**៤. បង្ហាញជា shadcn/ui Data Table**

ឯកសារ `columns.tsx` កំណត់ Column ដូចជា ឈ្មោះផលិតផល ប្រភេទ តម្លៃ និងស្តុក។ ឯកសារ `data-table-features.ts` បើកមុខងារ TanStack Table v9។ ឯកសារ `data-table.tsx` ប្រើ `useTable()` ដើម្បីគ្រប់គ្រង Table ហើយបង្ហាញជាមួយ Component `Table` របស់ shadcn/ui។

Pagination របស់ API ប្រើសម្រាប់ទាញទិន្នន័យឱ្យគ្រប់។ Pagination នៅលើ UI ប្រើសម្រាប់បែងចែកផលិតផលដែលទាញបានរួចជាទំព័រតូចៗ ដូចជា 10 ឬ 20 ជួរ។

## មុខងារដែលអាចសាកល្បង

- វាយពាក្យក្នុងប្រអប់ Search ដើម្បីស្វែងរកផលិតផល ប្រភេទ ឬម៉ាក។
- ជ្រើសរើស Category ដើម្បីច្រោះទិន្នន័យ។
- ចុច Header Product, Price ឬ Stock ដើម្បីតម្រៀប។
- ចុច Columns ដើម្បីបង្ហាញ ឬលាក់ Column។
- ប្ដូរ Rows per page និងចុចប៊ូតុងប្ដូរទំព័រ។
- ចុចឈ្មោះផលិតផល ឬរូបភ្នែក ដើម្បីមើលព័ត៌មានលម្អិត។
- ចុច Refresh products ដើម្បីទាញទិន្នន័យថ្មី។

## ត្រួតពិនិត្យ និង Build

```bash
npm run typecheck
npm test
npm run build
```

បន្ទាប់ពី Build ជោគជ័យ អាចប្រើ `npm start` ដើម្បីរត់ Production Build។

ទិន្នន័យនៅក្នុង Table មកពី API ពិតប្រាកដ។ ប្រសិនបើមានឈ្មោះ ឬតម្លៃសាកល្បងនៅក្នុង API វានឹងត្រូវបង្ហាញតាមទិន្នន័យនោះ។ បើ API មិនដំណើរការ អ្នកនឹងឃើញសារបញ្ហា និងប៊ូតុង Try again។
