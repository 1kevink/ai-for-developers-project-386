import { Link, Route, Routes } from "react-router";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function AppHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
        <Link to="/" className="font-heading text-base font-medium">
          Календарь звонков
        </Link>
        <nav>
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
            Главная
          </Link>
        </nav>
      </div>
    </header>
  );
}

function HomePage() {
  return (
    <main className="mx-auto grid w-full max-w-5xl gap-10 px-6 py-16 md:grid-cols-2 md:items-center">
      <section className="flex flex-col items-start gap-5">
        <p className="text-sm text-muted-foreground">Запись на звонок</p>
        <h1 className="font-heading text-4xl font-medium tracking-tight">Календарь звонков</h1>
        <p className="max-w-md text-base text-muted-foreground">
          Выберите удобное время и запишитесь на звонок. Регистрация не нужна.
        </p>
        <Button asChild size="lg">
          <Link to="/booking">Записаться</Link>
        </Button>
      </section>
      <Card>
        <CardHeader>
          <CardTitle>Что доступно прямо сейчас</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Здесь будет доступное время для записи.</p>
        </CardContent>
      </Card>
    </main>
  );
}

function BookingPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col items-start gap-5 px-6 py-16">
      <h1 className="font-heading text-4xl font-medium tracking-tight">Запись на звонок</h1>
      <p className="text-base text-muted-foreground">Запись появится позже.</p>
      <Button asChild variant="outline">
        <Link to="/">На главную</Link>
      </Button>
    </main>
  );
}

function App() {
  return (
    <div className="min-h-svh bg-background">
      <AppHeader />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/booking" element={<BookingPage />} />
      </Routes>
    </div>
  );
}

export default App;
