from django.db.models.signals import post_save
from django.dispatch import receiver
from employees.models import Organization
from helpdesk.models import HelpdeskCategory, HelpdeskFieldOption, HelpdeskOptionType

DEFAULT_EQUIPMENT_ITEMS = [
    'Mouse',
    'Keyboard',
    'Monitor / Screen',
    'Laptop',
    'Headset',
    'Charger / Adapter',
    'Laptop Stand',
    'ID Card / Access Card',
]

DEFAULT_SUBJECT_OPTIONS = [
    'Request new equipment',
    'Hardware / device issue',
    'Salary / payslip query',
    'Leave / attendance query',
    'ID card / access issue',
]


@receiver(post_save, sender=Organization)
def create_default_helpdesk_categories(sender, instance, created, **kwargs):
    if created:
        defaults = ['HR Query', 'IT Support', 'Payroll & Compensation', 'Other']
        for name in defaults:
            HelpdeskCategory.objects.get_or_create(organization=instance, name=name)
        for name in DEFAULT_EQUIPMENT_ITEMS:
            HelpdeskFieldOption.objects.get_or_create(
                organization=instance,
                option_type=HelpdeskOptionType.EQUIPMENT,
                name=name,
            )
        for name in DEFAULT_SUBJECT_OPTIONS:
            HelpdeskFieldOption.objects.get_or_create(
                organization=instance,
                option_type=HelpdeskOptionType.SUBJECT,
                name=name,
            )
