from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

from attendance.biometric_views import iclock_cdata, iclock_devicecmd, iclock_getrequest

urlpatterns = [
    path("admin/", admin.site.urls),
    path("iclock/cdata", iclock_cdata),
    path("iclock/cdata/", iclock_cdata),
    path("iclock/cdata.aspx", iclock_cdata),
    path("iclock/getrequest", iclock_getrequest),
    path("iclock/getrequest/", iclock_getrequest),
    path("iclock/getrequest.aspx", iclock_getrequest),
    path("iclock/devicecmd", iclock_devicecmd),
    path("iclock/devicecmd/", iclock_devicecmd),
    path("iclock/devicecmd.aspx", iclock_devicecmd),
    path("iClock/cdata", iclock_cdata),
    path("iClock/cdata/", iclock_cdata),
    path("iClock/getrequest", iclock_getrequest),
    path("iClock/getrequest/", iclock_getrequest),
    path("iClock/devicecmd", iclock_devicecmd),
    path("iClock/devicecmd/", iclock_devicecmd),
    path("api/", include("accounts.urls")),
    path("api/", include("employees.urls")),
    path("api/", include("attendance.urls")),
    path("api/", include("leave_management.urls")),
    path("api/", include("payroll.urls")),
    path("api/reports/", include("reports.urls")),
    path("api/platform/", include("saas_platform.urls")),
    path("api/letters/", include("letters.urls")),
    path("api/expenses/", include("expenses.urls")),
    path("api/helpdesk/", include("helpdesk.urls")),
    path("api/", include("assets.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
