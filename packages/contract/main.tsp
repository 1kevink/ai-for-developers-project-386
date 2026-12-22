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
