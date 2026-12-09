"""Helpers for face descriptor validation, matching, and optional snapshot upload."""

from __future__ import annotations

import logging
import math
from typing import Iterable

from rest_framework import serializers

from .rule_settings import resolve_shift_rule

logger = logging.getLogger(__name__)

FACE_DESCRIPTOR_LENGTH = 128
FACE_MATCH_THRESHOLD = 0.50


def validate_face_descriptor(raw) -> list[float]:
    """Validate and normalize a 128-element numeric face descriptor."""
    if not isinstance(raw, (list, tuple)) or len(raw) != FACE_DESCRIPTOR_LENGTH:
        raise serializers.ValidationError(
            {"face_descriptor": f"Expected a {FACE_DESCRIPTOR_LENGTH}-value face descriptor."}
        )
    out: list[float] = []
    for val in raw:
        try:
            f = float(val)
        except (TypeError, ValueError) as exc:
            raise serializers.ValidationError(
                {"face_descriptor": "Face descriptor must contain only numbers."}
            ) from exc
        if not math.isfinite(f):
            raise serializers.ValidationError(
                {"face_descriptor": "Face descriptor contains invalid numbers."}
            )
        out.append(f)
    return out


def euclidean_distance(a: Iterable[float], b: Iterable[float]) -> float:
    return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)))


def verify_face_for_employee(employee, raw_descriptor, device: str = "web") -> bool:
    """Verify a live face descriptor against the employee's enrolled descriptor."""
    settings = resolve_shift_rule(employee)
    # A request-controlled device value must never be able to bypass a required check.
    required = bool(settings.require_face_clock_in)

    if raw_descriptor is None:
        if required:
            if not employee.face_descriptor:
                raise serializers.ValidationError(
                    {"detail": "Face is not enrolled yet. Please enroll your face first."}
                )
            raise serializers.ValidationError(
                {"detail": "Live face verification is required to clock in or out."}
            )
        return False

    if not employee.face_descriptor:
        if required:
            raise serializers.ValidationError(
                {"detail": "Face is not enrolled yet. Please enroll your face first."}
            )
        return False

    incoming = validate_face_descriptor(raw_descriptor)
    stored = validate_face_descriptor(employee.face_descriptor)
    dist = euclidean_distance(stored, incoming)
    if dist > FACE_MATCH_THRESHOLD:
        raise serializers.ValidationError(
            {"detail": "Face verification failed. Please look at the camera in good lighting and try again."}
        )
    return True


def upload_face_snapshot(face_photo: str | None, employee_id: int, punch_type: str) -> str:
    """Upload a base64 face snapshot to Cloudinary (or local media storage fallback); never fail the punch."""
    if not face_photo or not isinstance(face_photo, str):
        return ""
    if not face_photo.startswith("data:image/"):
        return ""
    try:
        import uuid
        import cloudinary
        import cloudinary.uploader

        cfg = cloudinary.config()
        if getattr(cfg, "cloud_name", None):
            res = cloudinary.uploader.upload(
                face_photo,
                resource_type="image",
                folder="attendance_faces",
                public_id=f"emp_{employee_id}_{punch_type}_{uuid.uuid4().hex[:10]}",
                unique_filename=True,
                overwrite=False,
            )
            return res.get("secure_url", "") or ""
    except Exception as exc:
        logger.warning("Cloudinary face snapshot upload skipped: %s", exc)

    try:
        import base64
        import uuid
        from django.core.files.base import ContentFile
        from django.core.files.storage import default_storage

        _, b64_data = face_photo.split(",", 1)
        raw_bytes = base64.b64decode(b64_data)
        filename = f"attendance_faces/emp_{employee_id}_{punch_type}_{uuid.uuid4().hex[:10]}.jpg"
        saved_path = default_storage.save(filename, ContentFile(raw_bytes))
        return default_storage.url(saved_path)
    except Exception as exc:
        logger.warning("Local face snapshot save skipped: %s", exc)
        return ""
