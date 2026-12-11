"""Helpers for employee onboarding."""


def next_employee_code() -> str:
    """Generate next unique code: EMP-00001, EMP-00002, ..."""
    from .models import Employee

    prefix = "EMP-"
    existing = (
        Employee.objects.filter(employee_code__startswith=prefix)
        .values_list("employee_code", flat=True)
    )
    max_n = 0
    for code in existing:
        part = code.replace(prefix, "", 1)
        if part.isdigit():
            max_n = max(max_n, int(part))
    n = max_n + 1
    code = f"{prefix}{n:05d}"
    while Employee.objects.filter(employee_code=code).exists():
        n += 1
        code = f"{prefix}{n:05d}"
    return code


def next_biometric_pin(organization, employee_code: str = "") -> str:
    """Generate the next unique numeric biometric PIN for an organization."""
    from .models import Employee

    if not organization:
        return ""

    existing_pins = set(
        Employee.objects.filter(organization=organization)
        .exclude(biometric_pin="")
        .values_list("biometric_pin", flat=True)
    )

    digits = "".join(ch for ch in (employee_code or "") if ch.isdigit())
    if digits:
        candidate = str(int(digits))
        if candidate not in existing_pins:
            return candidate

    max_n = 0
    for pin in existing_pins:
        if pin.isdigit():
            max_n = max(max_n, int(pin))
    n = max_n + 1
    while str(n) in existing_pins:
        n += 1
    return str(n)
