# Data Flow

```
Route (src/app/dashboard/<module>/page.tsx)
  -> Route UI (_components/) or Feature View (src/features/<module>/components/)
    -> Hook (src/features/<module>/hooks/use-*.ts)
      -> Service (src/features/<module>/services/*.service.ts)
        -> Feature API (src/features/<module>/api/*.api.ts)
          -> Global HTTP Client (src/lib/api/client.ts)
            -> Types & Utils (src/types/, src/lib/)
```
