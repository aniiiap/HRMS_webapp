"""
ASGI config for hrms project.

It exposes the ASGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/6.0/howto/deployment/asgi/
"""

import os

from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'hrms.settings')

django_asgi_app = get_asgi_application()


async def application(scope, receive, send):
    if scope["type"] == "websocket":
        path = (scope.get("path") or "").rstrip("/")
        if path == "/pub/chat":
            from attendance.biometric_ws import biometric_ws_app
            await biometric_ws_app(scope, receive, send)
            return
        await send({"type": "websocket.close", "code": 4004})
        return
    await django_asgi_app(scope, receive, send)
