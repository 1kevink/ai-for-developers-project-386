import { health } from "@call-calendar/sdk";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function App() {
  const [healthStatus, setHealthStatus] = useState("проверка…");

  useEffect(() => {
    void health()
      .then(({ data, error }) => {
        if (error || data?.status !== "ok") {
          setHealthStatus("недоступен");
          return;
        }
        setHealthStatus(data.status);
      })
      .catch(() => {
        setHealthStatus("недоступен");
      });
  }, []);

  return (
    <main className="flex min-h-svh flex-col items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Календарь звонков</CardTitle>
          <CardDescription>
            Каркас приложения: фронтенд вызывает GET /health через SDK.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p>
            Статус API: <span data-testid="health-status">{healthStatus}</span>
          </p>
          <Button type="button" onClick={() => window.location.reload()}>
            Обновить
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}

export default App;
