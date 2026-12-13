import re

import frappe
from frappe.utils import escape_html


@frappe.whitelist(allow_guest=True)
def submit_contact(name: str, email: str, message: str):
    """Send a public XECUTO enquiry to the configured contact inbox."""
    name = (name or "").strip()
    email = (email or "").strip()
    message = (message or "").strip()

    if not name or not email or not message:
        frappe.throw("Name, email and message are required.")

    if len(name) > 120 or len(email) > 254 or len(message) > 5000:
        frappe.throw("One or more fields exceed the allowed length.")

    # Reject malformed addresses while allowing normal email characters.
    if not re.fullmatch(r"[^\\s@]+@[^\\s@]+\\.[^\\s@]+", email):
        frappe.throw("Please provide a valid email address.")

    recipient = frappe.conf.get("xecuto_contact_email")
    if not recipient:
        frappe.throw(
            "The website contact inbox has not been configured yet.",
            frappe.ValidationError,
        )

    safe_message = escape_html(message).replace("\\n", "<br>")
    frappe.sendmail(
        recipients=[recipient],
        subject=f"New XECUTO website enquiry from {name}",
        message=(
            f"<p><b>Name:</b> {escape_html(name)}</p>"
            f"<p><b>Email:</b> {escape_html(email)}</p>"
            f"<p><b>Message:</b></p><p>{safe_message}</p>"
        ),
        reply_to=email,
        now=True,
    )
    return {"success": True, "message": "Enquiry sent successfully."}
