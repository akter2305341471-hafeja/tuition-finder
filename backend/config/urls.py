
from django.conf import settings
from django.http import HttpResponse
from django.urls import include, path, re_path

from .admin_site import tuition_admin_site


def spa(request, *args, **kwargs):
    """Serve the React frontend."""
    index = settings.FRONTEND_BUILD / "index.html"

    if not index.exists():
        return HttpResponse(
            "Frontend build not found. Run npm run build inside frontend.",
            status=501,
        )

    return HttpResponse(
        index.read_text(encoding="utf-8"),
        content_type="text/html",
    )


urlpatterns = [
    path("django-admin/", tuition_admin_site.urls),

    path("api/", include("accounts.urls")),
    path("api/", include("tuitions.urls")),
    path("api/", include("reviews.urls")),

    re_path(r"^(?!api/|django-admin/|static/).*$", spa),
]

