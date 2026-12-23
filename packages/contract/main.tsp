import "@typespec/http";

using TypeSpec.Http;

@service(#{ title: "Call Calendar" })
namespace CallCalendar;

model HealthStatus {
  status: "ok";
}

@route("/health")
@get
op health(): HealthStatus;

model EventType {
  id: string;
  title: string;
  description: string;
  durationMinutes: int32;
}

@route("/event-types")
@get
op listEventTypes(): EventType[];
