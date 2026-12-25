import json
import urllib.request
import urllib.error
from datetime import timedelta
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.validators import validate_email
from django.db import transaction
from django.utils import timezone
from django.utils.html import escape
from django.utils.text import slugify
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework.throttling import AnonRateThrottle
from rest_framework_simplejwt.tokens import RefreshToken
from django.conf import settings

from employees.models import Employee, Organization, OrganizationPlan
from .models import UserRole
from .serializers import _user_payload

def _send_resend_email(to_emails, subject, html_content, text_content=None, reply_to=None):
    api_key = settings.RESEND_API_KEY
    from_email = settings.RESEND_FROM_EMAIL or 'Global WorkSphere <info@globalworksphere.com>'
    
    if not api_key:
        raise Exception("Email provider is not configured properly.")
    payload = {
        "from": from_email,
        "to": to_emails,
        "subject": subject,
        "html": html_content,
    }
    if text_content:
        payload["text"] = text_content
    if reply_to:
        payload["reply_to"] = reply_to

    req = urllib.request.Request(
        "https://api.resend.com/emails",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "Accept": "application/json",
            "User-Agent": "HRCore/1.0 (+https://globalworksphere.com)",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            if 200 <= resp.status < 300:
                return True
            else:
                raise Exception(f"Resend API returned {resp.status}")
    except urllib.error.HTTPError as e:
        error_msg = e.read().decode()
        print(f"Failed to send email via Resend: {e.code} {error_msg}")
        raise Exception(f"Email delivery failed: {error_msg}")
    except Exception as e:
        print(f"Failed to send email via Resend: {e}")
        raise Exception("Email delivery failed due to a server configuration issue.")

@api_view(['POST'])
@permission_classes([AllowAny])
def contact_us(request):
    try:
        data = request.data
        name = data.get('name')
        email = data.get('email')
        company = data.get('company')
        phone = data.get('phone')
        message = data.get('message')
        employees = data.get('employees', 'Not specified')

        if not all([name, email, message]):
            return Response({'error': 'Name, email and message are required'}, status=status.HTTP_400_BAD_REQUEST)

        # 1. Send lead info to admins
        admin_subject = f"Demo Request: {name} from {company or 'No Company'}"
        admin_body = f"""
        <h2>New Demo Request</h2>
        <p><strong>Name:</strong> {name}</p>
        <p><strong>Email:</strong> {email}</p>
        <p><strong>Phone:</strong> {phone}</p>
        <p><strong>Company:</strong> {company}</p>
        <p><strong>Employee Count:</strong> {employees}</p>
        <br/>
        <p><strong>Message:</strong></p>
        <p>{message}</p>
        """
        admin_text = f"New Demo Request\n\nName: {name}\nEmail: {email}\nPhone: {phone}\nCompany: {company}\nEmployee Count: {employees}\n\nMessage:\n{message}"
        _send_resend_email(['info@globalworksphere.com'], admin_subject, admin_body, text_content=admin_text, reply_to=email)

        # 2. Send Thank You email to the user
        user_subject = "Thank you for requesting a demo - GlobalWorkSphere"
        user_body = f"""
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Hi {name},</h2>
            <p>Thank you for reaching out to GlobalWorkSphere!</p>
            <p>We have received your demo request and our team will get back to you shortly to schedule a personalized walkthrough of our platform.</p>
            <p>In the meantime, feel free to check out our <a href="https://globalworksphere.com">website</a> for more information about our features.</p>
            <br/>
            <p>Best regards,</p>
            <p><strong>The GlobalWorkSphere Team</strong></p>
        </div>
        """
        user_text = f"Hi {name},\n\nThank you for reaching out to GlobalWorkSphere!\nWe have received your demo request and our team will get back to you shortly to schedule a personalized walkthrough of our platform.\n\nBest regards,\nThe GlobalWorkSphere Team"
        _send_resend_email([email], user_subject, user_body, text_content=user_text)
        
        return Response({'message': 'Thank you! Your request has been sent successfully.'})
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


VALID_TRIAL_PAGE_KEYS = {
    "dashboard",
    "payroll",
    "employees",
    "attendance",
    "announcements",
    "leaves",
    "letters",
    "holidays",
    "expenses",
    "resignation",
    "helpdesk",
    "platform-support",
    "expenses-approvals",
    "organizations",
    "reports",
    "assets",
}

PAGE_LABELS = {
    "dashboard": "Overview Dashboard",
    "employees": "Core HR & Employees",
    "attendance": "Attendance & Biometrics",
    "leaves": "Leave Management",
    "payroll": "Payroll Management",
    "expenses": "Expense Management",
    "expenses-approvals": "Expense Approvals",
    "letters": "Document Center & Letters",
    "assets": "Asset Management",
    "reports": "Reports & Analytics",
    "helpdesk": "Helpdesk & Support",
    "announcements": "Announcements",
    "holidays": "Holiday Calendar",
    "resignation": "Resignation & Exit",
    "organizations": "Organization Settings",
    "platform-support": "Platform Support",
}


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([AnonRateThrottle])
def free_trial_signup(request):
    data = request.data or {}
    company_name = (data.get("company_name") or "").strip()
    full_name = (data.get("full_name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    phone = (data.get("phone") or "").strip()
    password = data.get("password") or ""
    raw_pages = data.get("selected_pages")

    if not company_name or not full_name or not email or not password:
        return Response(
            {"error": "Company name, full name, work email, and password are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        validate_email(email)
    except DjangoValidationError:
        return Response({"error": "Please enter a valid work email address."}, status=status.HTTP_400_BAD_REQUEST)

    if len(password) < 8:
        return Response({"error": "Password must be at least 8 characters long."}, status=status.HTTP_400_BAD_REQUEST)

    User = get_user_model()
    if User.objects.filter(email__iexact=email).exists():
        return Response(
            {"error": "An account with this email already exists. Please sign in instead."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not isinstance(raw_pages, list) or len(raw_pages) == 0:
        return Response(
            {"error": "Please select at least one product module for your free trial."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    cleaned_pages = []
    seen = set()
    for key in raw_pages:
        if isinstance(key, str) and key in VALID_TRIAL_PAGE_KEYS and key not in seen:
            seen.add(key)
            cleaned_pages.append(key)

    if not cleaned_pages:
        return Response(
            {"error": "Please select at least one valid product module."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    for required_key in ("dashboard", "organizations", "platform-support"):
        if required_key not in seen:
            seen.add(required_key)
            cleaned_pages.append(required_key)
    if "expenses" in seen and "expenses-approvals" not in seen:
        seen.add("expenses-approvals")
        cleaned_pages.append("expenses-approvals")

    name_parts = full_name.split(None, 1)
    first_name = name_parts[0]
    last_name = name_parts[1] if len(name_parts) > 1 else ""

    trial_ends_at = timezone.now() + timedelta(days=3)

    base_slug = slugify(company_name)[:70] or "company"
    slug = base_slug
    idx = 2
    while Organization.objects.filter(slug=slug).exists():
        slug = f"{base_slug[:70 - len(str(idx)) - 1]}-{idx}"
        idx += 1

    with transaction.atomic():
        org = Organization.objects.create(
            name=company_name,
            slug=slug,
            contact_email=email,
            contact_phone=phone,
            plan=OrganizationPlan.TRIAL,
            trial_ends_at=trial_ends_at,
            allowed_pages=cleaned_pages,
            is_active=True,
        )
        user = User.objects.create_user(
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
            role=UserRole.ADMIN,
            organization=org,
            contact_email=email,
            is_active=True,
            onboarding_pending=False,
        )
        Employee.objects.create(
            user=user,
            organization=org,
            employee_code=f"ADMIN-{user.id}",
            phone=phone,
        )

    selected_labels = [PAGE_LABELS.get(k, k) for k in cleaned_pages if k not in ("dashboard", "organizations", "platform-support", "expenses-approvals")]
    selected_summary = ", ".join(selected_labels) if selected_labels else "Overview"
    trial_end_str = timezone.localtime(trial_ends_at).strftime("%d %b %Y, %I:%M %p %Z")

    safe_company = escape(company_name)
    safe_full_name = escape(full_name)
    safe_first_name = escape(first_name)
    safe_email = escape(email)
    safe_phone = escape(phone or "Not provided")
    safe_summary = escape(selected_summary)

    try:
        admin_subject = f"New 3-Day Free Trial Signup: {company_name}"
        admin_body = f"""
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b;">
            <h2 style="color: #0875e1;">New 3-Day Free Trial Enrollment</h2>
            <p>A new organization has enrolled in a 3-day free trial on GlobalWorkSphere.</p>
            <table style="border-collapse: collapse; width: 100%; max-width: 560px; margin-top: 12px;">
                <tr><td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Company Name</td><td style="padding: 8px; border: 1px solid #e2e8f0;">{safe_company}</td></tr>
                <tr><td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Contact Name</td><td style="padding: 8px; border: 1px solid #e2e8f0;">{safe_full_name}</td></tr>
                <tr><td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Work Email</td><td style="padding: 8px; border: 1px solid #e2e8f0;">{safe_email}</td></tr>
                <tr><td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Phone</td><td style="padding: 8px; border: 1px solid #e2e8f0;">{safe_phone}</td></tr>
                <tr><td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Selected Products</td><td style="padding: 8px; border: 1px solid #e2e8f0;">{safe_summary}</td></tr>
                <tr><td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Trial Expires</td><td style="padding: 8px; border: 1px solid #e2e8f0;">{trial_end_str}</td></tr>
            </table>
        </div>
        """
        admin_text = (
            f"New 3-Day Free Trial Enrollment\n\n"
            f"Company: {company_name}\nContact: {full_name}\nEmail: {email}\n"
            f"Phone: {phone or 'Not provided'}\nSelected Products: {selected_summary}\n"
            f"Trial Expires: {trial_end_str}"
        )
        _send_resend_email(["info@globalworksphere.com"], admin_subject, admin_body, text_content=admin_text, reply_to=email)

        user_subject = f"Welcome to your 3-Day Free Trial - {company_name} | GlobalWorkSphere"
        user_body = f"""
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #0875e1;">Welcome to GlobalWorkSphere, {safe_first_name}!</h2>
            <p>Your <strong>3-day free trial</strong> workspace for <strong>{safe_company}</strong> is ready.</p>
            <p><strong>Selected Products:</strong> {safe_summary}</p>
            <p><strong>Trial Valid Until:</strong> {trial_end_str}</p>
            <p>After 3 days, trial access automatically expires. Reply to this email or contact our team whenever you're ready to upgrade.</p>
            <br/>
            <p>Best regards,<br/><strong>The GlobalWorkSphere Team</strong></p>
        </div>
        """
        _send_resend_email([email], user_subject, user_body)
    except Exception as mail_err:
        print(f"Free trial email notification error: {mail_err}")

    refresh = RefreshToken.for_user(user)
    return Response(
        {
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": _user_payload(user),
        },
        status=status.HTTP_201_CREATED,
    )
