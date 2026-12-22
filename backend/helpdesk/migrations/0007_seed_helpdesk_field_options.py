from django.db import migrations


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


def seed_options(apps, schema_editor):
    Organization = apps.get_model('employees', 'Organization')
    HelpdeskFieldOption = apps.get_model('helpdesk', 'HelpdeskFieldOption')
    for org in Organization.objects.all():
        for name in DEFAULT_EQUIPMENT_ITEMS:
            HelpdeskFieldOption.objects.get_or_create(
                organization=org,
                option_type='equipment',
                name=name,
            )
        for name in DEFAULT_SUBJECT_OPTIONS:
            HelpdeskFieldOption.objects.get_or_create(
                organization=org,
                option_type='subject',
                name=name,
            )


def reverse_seed(apps, schema_editor):
    pass


class Migration(migrations.Migration):
    dependencies = [
        ('helpdesk', '0006_helpdeskfieldoption'),
        ('employees', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(seed_options, reverse_seed),
    ]
